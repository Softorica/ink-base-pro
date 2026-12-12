import { invoiceTotals, type InvoiceLineMath } from "@/lib/invoice-totals";
import type { TaxMath } from "@/lib/quote-totals";
import { db } from "@/mocks/db";
import type { Invoice, InvoiceView, TaxSnapshot } from "@/schemas/invoices";

export function presentInvoice(invoice: Invoice): InvoiceView {
  const locked = invoice.status !== "draft";
  const math = invoice.lines.map((line) => lineMath(line.taxProfileId, line.quantity, line.rateMinor, line.discountMinor, locked ? snapshotFor(invoice.snapshots, line.taxProfileId) : null));
  const paidMinor = db.payments
    .filter((item) => item.invoiceId === invoice.id)
    .reduce((sum, item) => sum + countedPaid(item.status, item.amountMinor, item.refundedMinor), 0);
  const creditMinor = db.creditNotes
    .filter((item) => item.invoiceId === invoice.id)
    .reduce((sum, item) => sum + item.amountMinor, 0);
  const totals = invoiceTotals(math, invoice.depositMinor, paidMinor);
  totals.dueMinor = Math.max(0, totals.dueMinor - creditMinor);
  return {
    ...invoice,
    clientName: db.clients.find((item) => item.id === invoice.clientId)?.displayName ?? "",
    ...totals,
    paidMinor,
    displayStatus: displayStatus(invoice, totals.dueMinor, paidMinor),
  };
}

function lineMath(
  taxProfileId: string,
  quantity: number,
  rateMinor: number,
  discountMinor: number,
  frozen: TaxSnapshot | null,
): InvoiceLineMath {
  const profile = db.taxProfiles.find((item) => item.id === taxProfileId);
  const tax: TaxMath | null = frozen
    ? { rateBps: frozen.rateBps, inclusive: frozen.inclusive, exemption: frozen.exemption }
    : profile
      ? { rateBps: profile.rateBps, inclusive: profile.inclusive, exemption: profile.exemption }
      : null;
  return {
    quantity,
    rateMinor,
    discountMinor,
    tax,
    taxProfileId,
    taxName: frozen?.name ?? profile?.name ?? "",
  };
}

function countedPaid(status: string, amountMinor: number, refundedMinor: number) {
  if (status === "verified" || status === "partially_refunded") {
    return Math.max(0, amountMinor - refundedMinor);
  }
  return 0;
}

function snapshotFor(snapshots: TaxSnapshot[], taxProfileId: string) {
  return snapshots.find((item) => item.taxProfileId === taxProfileId) ?? snapshots[0] ?? null;
}

function displayStatus(invoice: Invoice, dueMinor: number, paidMinor: number): InvoiceView["displayStatus"] {
  if (invoice.status === "draft" || invoice.status === "void") {
    return invoice.status;
  }
  if (dueMinor <= 0) {
    return "paid";
  }
  if (paidMinor > 0) {
    return "partial";
  }
  const today = new Date().toISOString().slice(0, 10);
  return invoice.dueDate && invoice.dueDate < today ? "overdue" : "issued";
}

export function nextInvoiceNumber(organizationId: string) {
  const highest = db.invoices.reduce((max, item) => {
    if (item.organizationId !== organizationId) {
      return max;
    }
    const value = Number(item.number.replace("INV-", ""));
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 1000);
  return `INV-${highest + 1}`;
}
