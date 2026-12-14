import { bookings } from "@/mocks/bookings";
import { paymentSchema, type Payment } from "@/schemas/payments";
import type { Invoice } from "@/schemas/invoices";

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
  branchId: string,
): { invoices: Invoice[]; payments: Payment[] } {
  const invoices: Invoice[] = [];
  const payments: Payment[] = [];
  let sequence = 1001;
  const total = rateMinor + Math.round((rateMinor * 800) / 10000);
  STATUSES.forEach((status, index) => {
    const id = `inv_${prefix}_${index + 1}`;
    const linked = bookings.find((item) => item.id === bookingId);
    const depositMinor = status === "issued" && index === 1 && linked?.depositStatus === "verified" ? linked.depositAmountCents : 0;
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
      payments.push(paymentSchema.parse({ id: `pay_${id}`, organizationId, branchId, invoiceId: id, amountMinor: 5000, status: "verified", tender: "cash", createdOn: day(0) }));
    }
    if (status === "paid") {
      payments.push(paymentSchema.parse({ id: `pay_${id}`, organizationId, branchId, invoiceId: id, amountMinor: total - depositMinor, status: "verified", tender: "cash", createdOn: day(-2) }));
    }
    if (index === 1) {
      payments.push(paymentSchema.parse({
        id: `pay_${id}_pending`,
        organizationId,
        branchId,
        invoiceId: id,
        bookingId,
        amountMinor: 2000,
        status: "pending",
        tender: "bank",
        reference: `SEED-${id}`,
        bankName: "First Regional Bank",
        transferDate: day(-1),
        evidence: "seed-slip.pdf",
        submittedBy: organizationId === "org_harbor" ? "usr_sam" : "usr_maya",
        createdOn: day(-1),
      }));
    }
  });
  return { invoices, payments };
}

const northline = studio("org_northline", "nl", ["cli_alex", "cli_juniper", "cli_miles", "cli_sloane"], "tax_nl_sales", 15000, "Flash tattoo", "bkg_nl_h1", "br_northline");
const harbor = studio("org_harbor", "hb", ["cli_noah", "cli_harper", "cli_eden", "cli_kai"], "tax_hb_sales", 40000, "Custom piece", "bkg_hb_h1", "");

export const invoices: Invoice[] = [...northline.invoices, ...harbor.invoices];
export const payments: Payment[] = [...northline.payments, ...harbor.payments];
