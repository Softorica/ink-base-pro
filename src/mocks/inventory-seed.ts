import { hygieneLogSchema, lotSchema, purchaseOrderSchema, stockItemSchema, supplierSchema, type Lot, type StockItem, type Supplier } from "@/schemas/inventory";

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

const EXTRA = ["Green soap", "Gloves", "Stencil paper", "Machine bags", "Aftercare", "Grip tape", "Distilled water", "Paper towels", "Barrier film", "Ink caps", "Sharps box", "Petroleum jelly"];

function studio(organizationId: string, prefix: string, branchId: string) {
  const rows: { key: string; sku: string; name: string; units: number; reorder: number; expiry: number; lot: string }[] = [
    { key: "ink", sku: "INK-100", name: "Black lining ink", units: 20, reorder: 5, expiry: 400, lot: "LOT-100" },
    { key: "exp", sku: "INK-EXP", name: "Expired red", units: 8, reorder: 2, expiry: -10, lot: "LOT-EXP" },
    { key: "low", sku: "NEEDLE-1", name: "Round liner needles", units: 1, reorder: 5, expiry: 200, lot: "LOT-LOW" },
    ...EXTRA.map((name, index) => ({
      key: String(index + 4),
      sku: `SKU-${index + 4}`,
      name,
      units: 12,
      reorder: 3,
      expiry: 180,
      lot: `LOT-${index + 4}`,
    })),
  ];
  const items: StockItem[] = [];
  const lots: Lot[] = [];
  rows.forEach((row) => {
    const id = `stk_${prefix}_${row.key}`;
    items.push(stockItemSchema.parse({ id, organizationId, sku: row.sku, name: row.name, branchId, reorderLimit: row.reorder, unit: "unit" }));
    lots.push(lotSchema.parse({
      id: `lot_${prefix}_${row.key}`,
      organizationId,
      itemId: id,
      code: row.lot,
      expiresOn: day(row.expiry),
      units: row.units,
      branchId,
    }));
  });
  const suppliers: Supplier[] = [
    supplierSchema.parse({ id: `sup_${prefix}_1`, organizationId, name: "Pacific Ink Supply" }),
    supplierSchema.parse({ id: `sup_${prefix}_2`, organizationId, name: "Needle House" }),
  ];
  const orders = [purchaseOrderSchema.parse({
    id: `po_${prefix}_1`,
    organizationId,
    supplierId: suppliers[0]?.id ?? "",
    itemId: `stk_${prefix}_ink`,
    units: 6,
    status: "open",
    lotCode: `PO-${prefix}`,
    expiresOn: day(300),
  })];
  return { items, lots, suppliers, orders, hygiene: [hygieneLogSchema.parse({ id: `hyg_${prefix}_1`, organizationId, sessionId: prefix === "hb" ? "bkg_rx_ready" : "bkg_nl_1", checklist: "Chairs wiped, barriers on, sharps bin checked.", actorId: prefix === "hb" ? "usr_sam" : "usr_maya" })] };
}

const harbor = studio("org_harbor", "hb", "br_capitol");
const northline = studio("org_northline", "nl", "br_northline");

export const stockItems = [...harbor.items, ...northline.items];
export const lots = [...harbor.lots, ...northline.lots];
export const suppliers = [...harbor.suppliers, ...northline.suppliers];
export const purchaseOrders = [...harbor.orders, ...northline.orders];
export const hygieneLogs = [...harbor.hygiene, ...northline.hygiene];
