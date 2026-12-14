import { invoices, payments as invoicePayments } from "@/mocks/invoices";
import { paymentSchema, type LedgerEntry, type Payment } from "@/schemas/payments";

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

const EXTRAS = [
  { status: "draft", tender: "cash", amountMinor: 1000 },
  { status: "initiated", tender: "card", amountMinor: 1500 },
  { status: "pending", tender: "bank", amountMinor: 2500, review: "disputed", reference: "DISP" },
  { status: "pending", tender: "bank", amountMinor: 2600, review: "unmatched", reference: "NONE" },
  { status: "failed", tender: "card", amountMinor: 3000 },
  { status: "refunded", tender: "cash", amountMinor: 4000 },
  { status: "partially_refunded", tender: "card", amountMinor: 3500 },
  { status: "pending", tender: "bank", amountMinor: 1800, reference: "PEND" },
  { status: "failed", tender: "bank", amountMinor: 900, reference: "FAIL" },
  { status: "initiated", tender: "card", amountMinor: 2200 },
] as const;

function extras(organizationId: string, prefix: string, branchId: string): Payment[] {
  const invoiceId = `inv_${prefix}_5`;
  const settledId = `inv_${prefix}_4`;
  const owner = invoices.some((item) => item.id === invoiceId && item.organizationId === organizationId);
  if (!owner) {
    return [];
  }
  return EXTRAS.map((item, index) => paymentSchema.parse({
    id: `pay_${prefix}_x${index + 1}`,
    organizationId,
    branchId,
    invoiceId: item.status === "refunded" || item.status === "partially_refunded" ? settledId : invoiceId,
    amountMinor: item.amountMinor,
    status: item.status,
    tender: item.tender,
    review: "review" in item ? item.review : "none",
    reference: "reference" in item ? `${item.reference}-${prefix}` : "",
    bankName: item.tender === "bank" ? "First Regional Bank" : "",
    transferDate: item.tender === "bank" ? day(-index) : "",
    evidence: item.tender === "bank" ? "transfer.pdf" : "",
    submittedBy: organizationId === "org_harbor" ? "usr_sam" : "usr_maya",
    refundedMinor: item.status === "refunded" ? item.amountMinor : item.status === "partially_refunded" ? Math.round(item.amountMinor / 2) : 0,
    createdOn: day(-index),
  }));
}

export const payments: Payment[] = [
  ...invoicePayments,
  ...extras("org_northline", "nl", "br_northline"),
  ...extras("org_harbor", "hb", ""),
];

function entry(payment: Payment, amountMinor: number, memo: string, suffix: string): LedgerEntry {
  return {
    id: `led_${payment.id}${suffix}`,
    organizationId: payment.organizationId,
    paymentId: payment.id,
    at: `${payment.createdOn || day(0)}T15:00:00Z`,
    actorId: payment.submittedBy,
    amountMinor,
    tender: payment.tender,
    memo,
  };
}

export function seedLedger(rows: Payment[]): LedgerEntry[] {
  return rows.flatMap((payment) => {
    if (payment.status !== "verified" && payment.status !== "refunded" && payment.status !== "partially_refunded") {
      return [];
    }
    const posted = entry(payment, payment.amountMinor, "posted", "");
    if (payment.status === "refunded") {
      return [posted, entry(payment, -payment.amountMinor, "reversal", "_rev")];
    }
    if (payment.status === "partially_refunded") {
      return [posted, entry(payment, -Math.round(payment.amountMinor / 2), "reversal", "_rev")];
    }
    return [posted];
  });
}
