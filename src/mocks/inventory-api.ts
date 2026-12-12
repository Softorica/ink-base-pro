import { can } from "@/lib/permissions";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { adjustStock, attachHygiene, createOrder, receiveOrder, receiveStock, transferStock } from "@/mocks/inventory-moves";
import { onHand, readItem, recordMovement, stockText, stockToday, stockUnits } from "@/mocks/inventory-read";
import { useSessionStore } from "@/stores/session-store";

const STOCK = "Not enough stock.";
const EXPIRED = "This lot is expired.";
const RECALLED = "This lot is recalled.";
const REASON = "Enter a reason.";
const EXCEPTION = "Enter a reason for the stock exception.";

function gate() {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.inventory")) {
    return denied();
  }
  return session;
}

export function sessionLots(organizationId: string) {
  return db.lots.filter((item) => item.organizationId === organizationId).map((item) => ({
    id: item.id,
    code: item.code,
    units: item.units,
    expiresOn: item.expiresOn,
    expired: item.expiresOn < stockToday() || item.recalled,
  }));
}

export function consumeLot(organizationId: string, actorId: string, sessionId: string, lotId: string, units: number, reason = "Session") {
  const lot = db.lots.find((item) => item.id === lotId && item.organizationId === organizationId);
  if (!lot) {
    return failure("VALIDATION", STOCK, { lot: [STOCK] });
  }
  if (lot.expiresOn < stockToday()) {
    return failure("VALIDATION", EXPIRED, { lot: [EXPIRED] });
  }
  if (lot.recalled) {
    return failure("VALIDATION", RECALLED, { lot: [RECALLED] });
  }
  if (units <= 0 || units > lot.units) {
    return failure("VALIDATION", STOCK, { units: [STOCK] });
  }
  lot.units -= units;
  recordMovement(lot, "consume", units, actorId, reason, sessionId);
  if (sessionId) {
    db.lotLinks.push({ id: `lnk_${db.lotLinks.length + 1}`, organizationId, sessionId, lotId: lot.id, units });
  }
  saveMockRecords();
  return { data: { lotId: lot.id, units: lot.units } };
}

export function handleInventory(path: string, method: string, body: unknown) {
  const session = gate();
  if ("error" in session) {
    return session;
  }
  const parts = new URL(path, "http://mock.local").pathname.split("/").filter(Boolean);
  const id = parts[1] ?? "";
  const action = parts[2] ?? "";
  if (method === "GET" && !id) {
    return { data: list(session.organizationId) };
  }
  if (method === "GET" && id) {
    return readItem(session.organizationId, id);
  }
  if (method === "POST" && id === "orders") {
    return createOrder(session.organizationId, body);
  }
  if (method === "POST" && id === "hygiene") {
    return attachHygiene(session.organizationId, session.userId, body);
  }
  if (method === "POST" && action === "receive-order") {
    return receiveOrder(session.organizationId, session.userId, id);
  }
  if (method === "POST" && action) {
    return move(session.organizationId, session.userId, id, action, body);
  }
  return failure("NOT_FOUND", "That stock item was not found.", { id: ["Unknown id"] });
}

function list(organizationId: string) {
  const items = db.stockItems.filter((item) => item.organizationId === organizationId).map((item) => {
    const units = onHand(item.id);
    return { ...item, units, alert: units <= item.reorderLimit };
  });
  return {
    items,
    suppliers: db.suppliers.filter((item) => item.organizationId === organizationId),
    orders: db.purchaseOrders.filter((item) => item.organizationId === organizationId),
    hygiene: db.hygieneLogs.filter((item) => item.organizationId === organizationId),
    branches: db.branches.filter((item) => item.organizationId === organizationId).map((item) => ({ id: item.id, name: item.name })),
  };
}

function move(organizationId: string, actorId: string, id: string, action: string, body: unknown) {
  const item = db.stockItems.find((row) => row.id === id && row.organizationId === organizationId);
  const amount = stockUnits(body);
  const reason = stockText(body, "reason");
  if (!item || amount === null) {
    return failure("VALIDATION", "Enter the units.", { units: ["Enter the units."] });
  }
  if (!reason) {
    return failure("VALIDATION", action === "adjust" ? EXCEPTION : REASON, { reason: [REASON] });
  }
  if (action === "receive") {
    return receiveStock(item.id, organizationId, item.branchId, actorId, amount, reason, stockText(body, "lot") || `RCV-${db.lots.length + 1}`, stockText(body, "expiresOn") || stockToday());
  }
  const lot = db.lots.find((row) => row.id === stockText(body, "lotId") && row.itemId === item.id);
  if (!lot) {
    return failure("VALIDATION", "Choose a lot.", { lot: ["Choose a lot."] });
  }
  if (action === "consume") {
    const result = consumeLot(organizationId, actorId, "", lot.id, amount, reason);
    return "error" in result ? result : readItem(organizationId, item.id);
  }
  if (action === "transfer") {
    return transferStock(lot, actorId, amount, reason, stockText(body, "branchId"));
  }
  if (action === "adjust") {
    return adjustStock(lot, actorId, amount, reason);
  }
  return failure("NOT_FOUND", "That stock item was not found.", { id: ["Unknown id"] });
}
