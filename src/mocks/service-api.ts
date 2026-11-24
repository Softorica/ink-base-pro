import { handleEligibility } from "@/mocks/profile-api";
import { formatMoneyInput, parseMoneyInput } from "@/lib/money-input";
import { can } from "@/lib/permissions";
import { denied, failure, personName, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { addonInputSchema, catalogSaveSchema, type CatalogSave } from "@/schemas/catalog";
import type { ApiErrorBody } from "@/schemas/common";
import { serviceSchema, type Service } from "@/schemas/entities";
import { useSessionStore } from "@/stores/session-store";

const OPEN = new Set(["pending", "confirmed", "hold"]);

function openCatalog(): { organizationId: string; userId: string } | { error: ApiErrorBody } {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.services")) {
    return denied();
  }
  const membership = db.memberships.find(
    (item) => item.userId === session.userId && item.organizationId === session.organizationId && item.role === session.role,
  );
  if (!membership) {
    return denied();
  }
  return { organizationId: session.organizationId, userId: session.userId };
}

function owned(id: string, organizationId: string) {
  const service = db.services.find((item) => item.id === id);
  if (!service || service.organizationId !== organizationId) {
    return null;
  }
  return service;
}

function futureBookings(serviceId: string) {
  const now = Date.now();
  return db.bookings.filter(
    (item) => item.serviceId === serviceId && OPEN.has(item.status) && Date.parse(item.startsAt) > now,
  ).length;
}

function zone() {
  const branchId = useSessionStore.getState().branchId;
  return db.branches.find((item) => item.id === branchId)?.timezone ?? "America/Chicago";
}

function present(service: Service) {
  const visibility = service.visibility === "published" ? "published" : "draft";
  return {
    id: service.id,
    visibility: service.visibility,
    futureBookings: futureBookings(service.id),
    timeZone: zone(),
    draft: {
      templateId: "",
      name: service.name,
      pricingMode: service.pricingMode,
      durationText: String(service.durationMinutes),
      priceText: formatMoneyInput(service.price.amountMinor),
      depositText: formatMoneyInput(service.deposit?.amountMinor ?? 0),
      category: service.category,
      description: service.description,
      visibility,
      taxBehavior: service.taxBehavior,
      depositPolicy: service.depositPolicy,
      bufferText: String(service.bufferMinutes),
      percentText: String(service.depositPercent),
    },
    addons: service.addons,
    history: service.history.map((item) => ({
      at: item.at,
      actor: personName(item.actorId),
      action: item.action,
      summary: item.summary,
    })),
  };
}

function write(service: Service, organizationId: string) {
  const index = db.services.findIndex((item) => item.id === service.id);
  if (index >= 0) {
    db.services[index] = service;
  } else if (service.organizationId === organizationId) {
    db.services.push(service);
  }
  saveMockRecords();
  return { data: present(service) };
}

function apply(current: Service | null, organizationId: string, userId: string, input: CatalogSave, id: string) {
  const action = !current ? (input.visibility === "published" ? "published" : "created") : input.visibility === "published" && current.visibility !== "published" ? "published" : "updated";
  return serviceSchema.parse({
    id,
    organizationId,
    name: input.name,
    durationMinutes: input.durationMinutes,
    pricingMode: input.pricingMode,
    price: { amountMinor: input.priceMinor, currency: "USD" },
    deposit: input.depositMinor > 0 ? { amountMinor: input.depositMinor, currency: "USD" } : undefined,
    category: input.category,
    description: input.description,
    visibility: input.visibility,
    taxBehavior: input.taxBehavior,
    depositPolicy: input.depositPolicy,
    depositPercent: input.depositPercent,
    bufferMinutes: input.bufferMinutes,
    addons: current?.addons ?? [],
    history: [
      ...(current?.history ?? []),
      { at: stamp(), actorId: userId, action, summary: input.name },
    ],
  });
}

export function handleServices(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const gate = openCatalog();
  if ("error" in gate) {
    return gate;
  }
  if (path === "/services" && method === "GET") {
    const services = db.services.filter((item) => item.organizationId === gate.organizationId);
    return {
      data: {
        categories: [...new Set(services.map((item) => item.category))].sort(),
        services: services.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          visibility: item.visibility,
          durationMinutes: item.durationMinutes,
          pricingMode: item.pricingMode,
          price: item.price,
        })),
      },
    };
  }
  if (path === "/services" && method === "POST") {
    const parsed = catalogSaveSchema.safeParse(body);
    if (!parsed.success) {
      return failure("VALIDATION", "Check the highlighted fields.", { depositMinor: ["Deposit cannot be greater than the price."] });
    }
    const id = `svc_${crypto.randomUUID()}`;
    return write(apply(null, gate.organizationId, gate.userId, parsed.data, id), gate.organizationId);
  }
  const [, id, action] = path.split("/").filter(Boolean);
  const service = id ? owned(id, gate.organizationId) : null;
  if (!service) {
    return denied();
  }
  if (!action && method === "GET") {
    return { data: present(service) };
  }
  if (!action && method === "POST") {
    const parsed = catalogSaveSchema.safeParse(body);
    if (!parsed.success) {
      return failure("VALIDATION", "Check the highlighted fields.", { depositMinor: ["Deposit cannot be greater than the price."] });
    }
    return write(apply(service, gate.organizationId, gate.userId, parsed.data, service.id), gate.organizationId);
  }
  if (action === "eligibility") {
    return handleEligibility(service.id, method, body, gate.organizationId);
  }
  if (action === "archive" && method === "POST") {
    const next = serviceSchema.parse({
      ...service,
      visibility: "archived",
      history: [...service.history, { at: stamp(), actorId: gate.userId, action: "archived", summary: `${futureBookings(service.id)} future bookings` }],
    });
    return write(next, gate.organizationId);
  }
  if (action === "addons" && method === "POST") {
    const parsed = addonInputSchema.safeParse(body);
    if (!parsed.success) {
      return failure("VALIDATION", "Check the highlighted fields.", { name: ["This field is required."] });
    }
    const price = parseMoneyInput(parsed.data.priceText || "0");
    if (price === null) {
      return failure("VALIDATION", "Check the highlighted fields.", { priceText: ["Enter a price in dollars and cents."] });
    }
    const next = serviceSchema.parse({
      ...service,
      addons: [
        ...service.addons,
        {
          id: `add_${crypto.randomUUID()}`,
          name: parsed.data.name.trim(),
          priceDeltaMinor: price,
          minutesDelta: Number(parsed.data.minutesText),
          eligible: parsed.data.eligible,
        },
      ],
      history: [...service.history, { at: stamp(), actorId: gate.userId, action: "updated", summary: parsed.data.name.trim() }],
    });
    return write(next, gate.organizationId);
  }
  return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
}
