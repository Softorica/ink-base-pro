import { failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { readItem, recordMovement, stockText, stockToday, stockUnits } from "@/mocks/inventory-read";
import { lotSchema, purchaseOrderSchema, type Lot } from "@/schemas/inventory";

const STOCK = "Not enough stock.";
const EXCEPTION = "Enter a reason for the stock exception.";
const SUPPLIER = "Choose a supplier.";
const BRANCH = "Choose a destination branch.";

export function receiveStock(itemId: string, organizationId: string, branchId: string, actorId: string, amount: number, reason: string, code: string, expiresOn: string) {
  if (amount <= 0) {
    return failure("VALIDATION", "Enter the units.", { units: ["Enter the units."] });
  }
  const existing = db.lots.find((row) => row.itemId === itemId && row.code === code);
  const lot = existing ?? lotSchema.parse({ id: `lot_${db.lots.length + 1}`, organizationId, itemId, code, expiresOn, units: 0, branchId });
  if (!existing) {
    db.lots.push(lot);
  }
  lot.units += amount;
  recordMovement(lot, "receive", amount, actorId, reason);
  saveMockRecords();
  return readItem(organizationId, itemId);
}

export function transferStock(lot: Lot, actorId: string, amount: number, reason: string, branchId: string) {
  const branch = db.branches.find((item) => item.id === branchId && item.organizationId === lot.organizationId);
  if (!branch) {
    return failure("VALIDATION", BRANCH, { branch: [BRANCH] });
  }
  if (amount <= 0 || amount > lot.units) {
    return failure("VALIDATION", STOCK, { units: [STOCK] });
  }
  lot.units -= amount;
  recordMovement(lot, "transfer", amount, actorId, reason);
  const dest = db.lots.find((item) => item.itemId === lot.itemId && item.code === lot.code && item.branchId === branch.id) ?? lotSchema.parse({ ...lot, id: `lot_${db.lots.length + 1}`, units: 0, branchId: branch.id });
  if (!db.lots.includes(dest)) {
    db.lots.push(dest);
  }
  dest.units += amount;
  saveMockRecords();
  return readItem(lot.organizationId, lot.itemId);
}

export function adjustStock(lot: Lot, actorId: string, amount: number, reason: string) {
  if (lot.units + amount < 0 && !reason) {
    return failure("VALIDATION", EXCEPTION, { reason: [EXCEPTION] });
  }
  lot.units += amount;
  recordMovement(lot, "adjust", amount, actorId, reason);
  saveMockRecords();
  return readItem(lot.organizationId, lot.itemId);
}

export function createOrder(organizationId: string, body: unknown) {
  const supplier = db.suppliers.find((item) => item.id === stockText(body, "supplierId") && item.organizationId === organizationId);
  const item = db.stockItems.find((row) => row.id === stockText(body, "itemId") && row.organizationId === organizationId);
  const amount = stockUnits(body);
  if (!supplier) {
    return failure("VALIDATION", SUPPLIER, { supplier: [SUPPLIER] });
  }
  if (!item || amount === null || amount <= 0) {
    return failure("VALIDATION", "Choose an item and the units.", { item: ["Choose an item and the units."] });
  }
  const order = purchaseOrderSchema.parse({
    id: `po_${db.purchaseOrders.length + 1}`,
    organizationId,
    supplierId: supplier.id,
    itemId: item.id,
    units: amount,
    status: "open",
    lotCode: stockText(body, "lot") || `PO-${db.purchaseOrders.length + 1}`,
    expiresOn: stockText(body, "expiresOn") || stockToday(),
  });
  db.purchaseOrders.push(order);
  saveMockRecords();
  return { data: order };
}

export function receiveOrder(organizationId: string, actorId: string, id: string) {
  const order = db.purchaseOrders.find((item) => item.id === id && item.organizationId === organizationId && item.status === "open");
  const item = db.stockItems.find((row) => row.id === order?.itemId);
  if (!order || !item) {
    return failure("VALIDATION", "That purchase order is not open.", { order: ["That purchase order is not open."] });
  }
  order.status = "received";
  return receiveStock(item.id, organizationId, item.branchId, actorId, order.units, "Goods received", order.lotCode, order.expiresOn);
}

export function attachHygiene(organizationId: string, actorId: string, body: unknown) {
  const sessionId = stockText(body, "sessionId");
  const checklist = stockText(body, "checklist");
  if (!sessionId || !checklist) {
    return failure("VALIDATION", "Enter the session and the checklist.", { checklist: ["Enter the session and the checklist."] });
  }
  const log = { id: `hyg_${db.hygieneLogs.length + 1}`, organizationId, sessionId, checklist, actorId };
  db.hygieneLogs.push(log);
  saveMockRecords();
  return { data: log };
}
