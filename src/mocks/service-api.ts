import { formatMoneyInput } from "@/lib/money-input";
import { can } from "@/lib/permissions";
import { denied, failure, personName, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { handleEligibility } from "@/mocks/profile-api";
import { addPriceRule, archiveServiceRecord, changeAddon, duplicateServiceRecord, removeAddon, restoreServiceRecord } from "@/mocks/service-actions";
import { catalogSaveSchema, type CatalogSave } from "@/schemas/catalog";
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
      noticeText: String(service.noticeHours),
      percentText: String(service.depositPercent),
    },
    addons: service.addons,
    priceRules: service.priceRules,
    priceHistory: service.priceHistory.map((item) => ({
      at: item.at,
      actor: personName(item.actorId),
      kind: item.kind,
      amountMinor: item.amountMinor,
    })),
    history: service.history.map((item) => ({
      at: item.at,
      actor: personName(item.actorId),
      action: item.action,
      summary: item.summary,
    })),
    publicPath: publicPath(service.organizationId),
  };
}

function publicPath(organizationId: string) {
  const profile = db.profiles.find((item) => item.organizationId === organizationId);
  return profile ? `/public/studios/${profile.slug}/book` : "";
}

function invalidSave(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const fields: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] = [issue.message];
  }
  return failure("VALIDATION", "Check the highlighted fields.", fields);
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
    noticeHours: input.noticeHours,
    sortIndex: current?.sortIndex ?? db.services.filter((item) => item.organizationId === organizationId).length,
    addons: current?.addons ?? [],
    priceRules: current?.priceRules ?? [],
    priceHistory: current?.priceHistory ?? [],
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
    const services = db.services
      .filter((item) => item.organizationId === gate.organizationId)
      .sort((left, right) => left.sortIndex - right.sortIndex || left.name.localeCompare(right.name));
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
  if (path === "/services/reorder" && method === "POST") {
    const ids = body && typeof body === "object" && "ids" in body && Array.isArray(body.ids) ? body.ids.map(String) : [];
    ids.forEach((serviceId, index) => {
      const service = db.services.find((item) => item.id === serviceId && item.organizationId === gate.organizationId);
      if (service) service.sortIndex = index;
    });
    saveMockRecords();
    return handleServices("/services", "GET", null);
  }
  if (path === "/services" && method === "POST") {
    const parsed = catalogSaveSchema.safeParse(body);
    if (!parsed.success) {
      return invalidSave(parsed.error);
    }
    const id = `svc_${crypto.randomUUID()}`;
    return write(apply(null, gate.organizationId, gate.userId, parsed.data, id), gate.organizationId);
  }
  const parts = path.split("/").filter(Boolean);
  const id = parts[1];
  const action = parts[2];
  const extra = parts[3];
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
      return invalidSave(parsed.error);
    }
    return write(apply(service, gate.organizationId, gate.userId, parsed.data, service.id), gate.organizationId);
  }
  if (action === "eligibility") {
    return handleEligibility(service.id, method, body, gate.organizationId);
  }
  if (action === "archive" && method === "POST") {
    return write(archiveServiceRecord(service, gate.userId, futureBookings(service.id)), gate.organizationId);
  }
  if (action === "restore" && method === "POST") {
    return write(restoreServiceRecord(service, gate.userId), gate.organizationId);
  }
  if (action === "duplicate" && method === "POST") {
    return write(duplicateServiceRecord(service, gate.userId), gate.organizationId);
  }
  if (action === "addons" && extra === "remove" && method === "POST") {
    const changed = removeAddon(service, gate.userId, body);
    return "error" in changed ? changed : write(changed.service, gate.organizationId);
  }
  if (action === "price-rules" && method === "POST") {
    const changed = addPriceRule(service, gate.userId, body);
    return "error" in changed ? changed : write(changed, gate.organizationId);
  }
  if (action === "addons" && method === "POST") {
    const changed = changeAddon(service, gate.userId, body);
    return "error" in changed ? changed : write(changed.service, gate.organizationId);
  }
  return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
}
