import { parseMoneyInput } from "@/lib/money-input";
import { failure, stamp } from "@/mocks/booking-access";
import { addonInputSchema } from "@/schemas/catalog";
import type { ApiErrorBody } from "@/schemas/common";
import { serviceSchema, type Service } from "@/schemas/entities";

export function archiveServiceRecord(service: Service, userId: string, future: number) {
  return serviceSchema.parse({
    ...service,
    visibility: "archived",
    history: [...service.history, { at: stamp(), actorId: userId, action: "archived", summary: `${future} future bookings` }],
  });
}

export function restoreServiceRecord(service: Service, userId: string) {
  return serviceSchema.parse({
    ...service,
    visibility: "draft",
    history: [...service.history, { at: stamp(), actorId: userId, action: "restored", summary: service.name }],
  });
}

export function duplicateServiceRecord(service: Service, userId: string) {
  const name = `${service.name} (copy)`;
  return serviceSchema.parse({
    ...service,
    id: `svc_${crypto.randomUUID()}`,
    name,
    visibility: "draft",
    history: [{ at: stamp(), actorId: userId, action: "created", summary: name }],
  });
}

export function changeAddon(service: Service, userId: string, body: unknown): { service: Service } | { error: ApiErrorBody } {
  const parsed = addonInputSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the highlighted fields.", { name: ["required"] });
  }
  const price = parseMoneyInput(parsed.data.priceText || "0");
  if (price === null) {
    return failure("VALIDATION", "Check the highlighted fields.", { priceText: ["price"] });
  }
  const nextAddon = {
    id: parsed.data.id && service.addons.some((item) => item.id === parsed.data.id) ? parsed.data.id : `add_${crypto.randomUUID()}`,
    name: parsed.data.name.trim(),
    priceDeltaMinor: price,
    minutesDelta: Number(parsed.data.minutesText),
    eligible: parsed.data.eligible,
  };
  const addons = parsed.data.id
    ? service.addons.map((item) => (item.id === parsed.data.id ? nextAddon : item))
    : [...service.addons, nextAddon];
  return {
    service: serviceSchema.parse({
      ...service,
      addons,
      history: [...service.history, { at: stamp(), actorId: userId, action: "updated", summary: nextAddon.name }],
    }),
  };
}

export function addPriceRule(service: Service, userId: string, body: unknown): Service | { error: ApiErrorBody } {
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const kind = record.kind;
  if (kind !== "fixed" && kind !== "hourly" && kind !== "session") {
    return failure("VALIDATION", "Choose a price rule.", { kind: ["invalid"] });
  }
  const amount = typeof record.amount === "string" ? parseMoneyInput(record.amount) : null;
  if (amount === null) {
    return failure("VALIDATION", "Price cannot be negative.", { amount: ["invalid"] });
  }
  return serviceSchema.parse({
    ...service,
    priceRules: [...service.priceRules, { id: `rule_${crypto.randomUUID().slice(0, 8)}`, kind, amountMinor: amount }],
    priceHistory: [...service.priceHistory, { at: stamp(), actorId: userId, kind, amountMinor: amount }],
  });
}

export function removeAddon(service: Service, userId: string, body: unknown): { service: Service } | { error: ApiErrorBody } {
  const id = (body as { id?: string } | null)?.id ?? "";
  const current = service.addons.find((item) => item.id === id);
  if (!current) {
    return failure("NOT_FOUND", "That add-on was not found.", { id: ["Unknown id"] });
  }
  return {
    service: serviceSchema.parse({
      ...service,
      addons: service.addons.filter((item) => item.id !== id),
      history: [...service.history, { at: stamp(), actorId: userId, action: "updated", summary: current.name }],
    }),
  };
}
