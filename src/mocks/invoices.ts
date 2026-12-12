import type { Invoice, StudioPayment } from "@/schemas/invoices";

const STATUSES = ["draft", "issued", "partial", "paid", "overdue", "void", "draft", "issued", "partial", "paid", "overdue", "void"] as const;

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function studio(
  organizationId: string,
  prefix: string,
  clients: string[],
  taxProfileId: string,
  rateMinor: number,
  description: string,
  bookingId: string,
): { invoices: Invoice[]; payments: StudioPayment[] } {
  const invoices: Invoice[] = [];
  const payments: StudioPayment[] = [];
  let sequence = 1001;
  const total = rateMinor + Math.round((rateMinor * 800) / 10000);
  STATUSES.forEach((status, index) => {
    const id = `inv_${prefix}_${index + 1}`;
    const depositMinor = status === "issued" && index === 1 ? 8000 : 0;
    invoices.push({
      id,
      organizationId,
      clientId: clients[index % clients.length] ?? clients[0] ?? "",
      bookingId: index === 1 ? bookingId : "",
      projectSessionId: "",
      quoteId: "",
      number: status === "draft" ? "" : `INV-${sequence++}`,
      status,
      currency: "USD",
      dueDate: day(status === "overdue" ? -3 : 14),
      depositMinor,
      lines: [{
        id: `${id}_l1`,
        description,
        quantity: 1,
        rateMinor,
        discountMinor: 0,
        taxProfileId,
      }],
      snapshots: status === "draft" ? [] : [{
        taxProfileId,
        name: organizationId === "org_northline" ? "Texas sales tax" : "Washington sales tax",
        rateBps: 800,
        inclusive: false,
        exemption: false,
        taxMinor: Math.round((rateMinor * 800) / 10000),
      }],
    });
    if (status === "partial") {
      payments.push({ id: `pay_${id}`, organizationId, invoiceId: id, amountMinor: 5000, status: "verified" });
    }
    if (status === "paid") {
      payments.push({ id: `pay_${id}`, organizationId, invoiceId: id, amountMinor: total - depositMinor, status: "verified" });
    }
    if (index === 1) {
      payments.push({ id: `pay_${id}_pending`, organizationId, invoiceId: id, amountMinor: 2000, status: "pending" });
    }
  });
  return { invoices, payments };
}

const northline = studio("org_northline", "nl", ["cli_alex", "cli_juniper", "cli_miles", "cli_sloane"], "tax_nl_sales", 15000, "Flash tattoo", "bkg_nl_h1");
const harbor = studio("org_harbor", "hb", ["cli_noah", "cli_harper", "cli_eden", "cli_kai"], "tax_hb_sales", 40000, "Custom piece", "bkg_hb_h1");

export const invoices: Invoice[] = [...northline.invoices, ...harbor.invoices];
export const payments: StudioPayment[] = [...northline.payments, ...harbor.payments];
