import { failure, personName, stamp } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import { movementSchema, type Lot } from "@/schemas/inventory";

export function stockToday() {
  return new Date().toISOString().slice(0, 10);
}

export function stockText(body: unknown, key: string) {
  return body && typeof body === "object" && key in body ? String((body as Record<string, unknown>)[key] ?? "").trim() : "";
}

export function stockUnits(body: unknown) {
  const value = Number(stockText(body, "units"));
  return Number.isInteger(value) ? value : null;
}

export function onHand(itemId: string) {
  return db.lots.filter((item) => item.itemId === itemId).reduce((sum, item) => sum + item.units, 0);
}

export function recordMovement(lot: Lot, kind: "receive" | "consume" | "transfer" | "adjust", units: number, actorId: string, reason: string, sessionId = "") {
  db.movements.push(movementSchema.parse({
    id: `mov_${db.movements.length + 1}`,
    organizationId: lot.organizationId,
    itemId: lot.itemId,
    lotId: lot.id,
    kind,
    units,
    branchId: lot.branchId,
    actorId,
    reason,
    sessionId,
    createdAt: stamp(),
  }));
}

export function readItem(organizationId: string, id: string) {
  const item = db.stockItems.find((row) => row.id === id && row.organizationId === organizationId);
  if (!item) {
    return failure("NOT_FOUND", "That stock item was not found.", { id: ["Unknown id"] });
  }
  return {
    data: {
      ...item,
      units: onHand(item.id),
      lots: db.lots.filter((lot) => lot.itemId === item.id),
      movements: db.movements.filter((row) => row.itemId === item.id).map((row) => ({ ...row, actorName: personName(row.actorId) })),
      branches: db.branches.filter((row) => row.organizationId === organizationId).map((row) => ({ id: row.id, name: row.name })),
    },
  };
}
