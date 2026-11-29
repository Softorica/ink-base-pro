export type QuoteLineAmounts = {
  quantity: number;
  rateMinor: number;
  discountMinor: number;
};

export type TaxMath = {
  rateBps: number;
  inclusive: boolean;
  exemption: boolean;
};

export function quoteTotals(lines: QuoteLineAmounts[], tax: TaxMath | null) {
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.rateMinor, 0);
  const discount = lines.reduce((sum, line) => sum + Math.min(line.discountMinor, line.quantity * line.rateMinor), 0);
  const base = Math.max(0, subtotal - discount);
  if (!tax || tax.exemption || tax.rateBps === 0) {
    return { subtotal, discount, taxMinor: 0, total: base };
  }
  if (tax.inclusive) {
    const net = Math.round((base * 10000) / (10000 + tax.rateBps));
    return { subtotal, discount, taxMinor: base - net, total: base };
  }
  const taxMinor = Math.round((base * tax.rateBps) / 10000);
  return { subtotal, discount, taxMinor, total: base + taxMinor };
}
