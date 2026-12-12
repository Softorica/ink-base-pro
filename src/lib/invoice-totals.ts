import { quoteTotals, type TaxMath } from "@/lib/quote-totals";

export type InvoiceLineMath = {
  quantity: number;
  rateMinor: number;
  discountMinor: number;
  tax: TaxMath | null;
  taxProfileId: string;
  taxName: string;
};

export function invoiceTotals(lines: InvoiceLineMath[], depositMinor: number, paidMinor: number) {
  let subtotal = 0;
  let discount = 0;
  let lineTax = 0;
  const groups = new Map<string, { tax: TaxMath | null; name: string; profileId: string; base: number }>();
  for (const line of lines) {
    const gross = line.quantity * line.rateMinor;
    const off = Math.min(line.discountMinor, Math.max(0, gross));
    const base = Math.max(0, gross - off);
    subtotal += gross;
    discount += off;
    lineTax += quoteTotals([{ quantity: 1, rateMinor: base, discountMinor: 0 }], line.tax).taxMinor;
    const key = `${line.taxProfileId}:${line.tax?.rateBps ?? 0}:${line.tax?.inclusive ?? false}:${line.tax?.exemption ?? false}`;
    const current = groups.get(key) ?? { tax: line.tax, name: line.taxName, profileId: line.taxProfileId, base: 0 };
    current.base += base;
    groups.set(key, current);
  }
  const snapshots = [...groups.values()].map((group) => ({
    taxProfileId: group.profileId,
    name: group.name,
    rateBps: group.tax?.rateBps ?? 0,
    inclusive: group.tax?.inclusive ?? false,
    exemption: group.tax?.exemption ?? true,
    taxMinor: quoteTotals([{ quantity: 1, rateMinor: group.base, discountMinor: 0 }], group.tax).taxMinor,
  }));
  const taxMinor = snapshots.reduce((sum, item) => sum + item.taxMinor, 0);
  const total = Math.max(0, subtotal - discount + taxMinor);
  const dueMinor = Math.max(0, total - depositMinor - paidMinor);
  return { subtotal, discount, taxMinor, roundingMinor: taxMinor - lineTax, total, dueMinor, snapshots };
}
