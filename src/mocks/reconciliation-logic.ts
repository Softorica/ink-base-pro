import { can } from "@/lib/permissions";
import { parseMoneyInput } from "@/lib/money-input";
import { denied, failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { presentInvoice } from "@/mocks/invoice-present";
import { recordAudit } from "@/mocks/audit-log";
import { verifyBank } from "@/mocks/payment-review";
import { restoreCredit } from "@/mocks/loyalty-api";
import { presentReconciliation, refundablePayments, statementState } from "@/mocks/reconciliation-present";
import { creditNoteSchema, refundSchema } from "@/schemas/reconciliation";
import type { Payment } from "@/schemas/payments";
import { useSessionStore } from "@/stores/session-store";

const EXCEEDS = "Refund exceeds what was paid.";
const LOCKED = "An issued credit note cannot be changed.";

function gate() {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.reconciliation")) {
    return denied();
  }
  return { userId: session.userId, organizationId: session.organizationId, role: session.role };
}

function money(value: unknown) {
  return parseMoneyInput(typeof value === "string" ? value : "");
}

function remaining(payment: Payment) {
  return Math.max(0, payment.amountMinor - payment.refundedMinor);
}

function allocate(organizationId: string, invoiceId: string, amount: number) {
  const rows = refundablePayments(organizationId, invoiceId);
  const total = rows.reduce((sum, item) => sum + remaining(item), 0);
  if (amount <= 0 || amount > total) {
    return null;
  }
  let used = 0;
  return rows.map((payment, index) => {
    const share = index === rows.length - 1 ? amount - used : Math.floor((amount * remaining(payment)) / total);
    used += share;
    return { payment, amountMinor: share };
  }).filter((item) => item.amountMinor > 0);
}

export function readReconciliation() {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  return { data: presentReconciliation(access.organizationId, access.role, access.userId) };
}

export function refundInvoice(body: { invoiceId?: string; amount?: string }) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const amount = money(body.amount);
  const invoice = db.invoices.find((item) => item.id === body.invoiceId && item.organizationId === access.organizationId);
  if (!invoice || amount === null) {
    return failure("VALIDATION", "Choose an invoice and an amount.", { amount: ["Choose an invoice and an amount."] });
  }
  const shares = allocate(access.organizationId, invoice.id, amount);
  if (!shares) {
    return failure("VALIDATION", EXCEEDS, { amount: [EXCEEDS] });
  }
  const view = presentInvoice(invoice);
  const taxMinor = view.total > 0 ? Math.round((amount * view.taxMinor) / view.total) : 0;
  const refund = refundSchema.parse({
    id: `rfd_${access.organizationId}_${db.refunds.length + 1}`,
    organizationId: access.organizationId,
    invoiceId: invoice.id,
    amountMinor: amount,
    taxMinor,
    lines: shares.map((item) => ({ paymentId: item.payment.id, tender: item.payment.tender, amountMinor: item.amountMinor })),
  });
  for (const share of shares) {
    restoreCredit(share.payment, share.amountMinor);
    share.payment.refundedMinor += share.amountMinor;
    share.payment.status = share.payment.refundedMinor >= share.payment.amountMinor ? "refunded" : "partially_refunded";
    db.ledger.push({
      id: `led_${refund.id}_${share.payment.id}`,
      organizationId: access.organizationId,
      paymentId: share.payment.id,
      at: stamp(),
      actorId: access.userId,
      amountMinor: -share.amountMinor,
      tender: share.payment.tender,
      memo: "reversal",
    });
  }
  db.refunds.push(refund);
  recordAudit({ tenantId: access.organizationId, action: "refund", reason: "Refund issued", before: invoice.number, after: String(amount) });
  saveMockRecords();
  return { data: { ...refund, statuses: shares.map((item) => item.payment.status) } };
}

export function issueCreditNote(body: { invoiceId?: string; amount?: string; reason?: string; noteId?: string }) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  if (body.noteId) {
    return failure("VALIDATION", LOCKED, { note: [LOCKED] });
  }
  const invoice = db.invoices.find((item) => item.id === body.invoiceId && item.organizationId === access.organizationId);
  const amount = money(body.amount);
  if (!invoice || invoice.status === "draft" || invoice.status === "void" || !invoice.number || amount === null || amount <= 0) {
    return failure("VALIDATION", "Choose an issued invoice and an amount.", { invoice: ["Choose an issued invoice and an amount."] });
  }
  const due = presentInvoice(invoice).dueMinor;
  if (amount > due) {
    return failure("VALIDATION", "Credit is above the remaining balance.", { amount: ["Credit is above the remaining balance."] });
  }
  const highest = db.creditNotes.filter((item) => item.organizationId === access.organizationId).reduce((max, item) => {
    const value = Number(item.number.replace("CN-", ""));
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 1000);
  const view = presentInvoice(invoice);
  const note = creditNoteSchema.parse({
    id: `cn_${access.organizationId}_${db.creditNotes.length + 1}`,
    organizationId: access.organizationId,
    invoiceId: invoice.id,
    number: `CN-${highest + 1}`,
    amountMinor: amount,
    taxMinor: view.total > 0 ? Math.round((amount * view.taxMinor) / view.total) : 0,
    reason: body.reason?.trim() || "Correction",
    issuedOn: new Date().toISOString().slice(0, 10),
  });
  db.creditNotes.push(note);
  recordAudit({ tenantId: access.organizationId, action: "credit-note", reason: note.reason, before: invoice.number, after: note.number });
  saveMockRecords();
  return { data: { ...note, invoiceNumber: invoice.number } };
}

export function matchStatement(id: string) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const line = db.statementLines.find((item) => item.id === id && item.organizationId === access.organizationId);
  if (!line) {
    return failure("NOT_FOUND", "That statement line was not found.", { id: ["Unknown id"] });
  }
  const state = statementState(line.reference, access.organizationId, line.matchedPaymentId);
  if (state === "duplicate") {
    return failure("VALIDATION", "That reference is on more than one statement line.", { reference: ["Duplicate reference"] });
  }
  if (state !== "ready") {
    return failure("VALIDATION", "No matching bank entry.", { reference: ["No matching bank entry."] });
  }
  const payment = db.payments.find((item) => item.organizationId === access.organizationId && item.tender === "bank" && item.status === "pending" && item.reference === line.reference);
  if (!payment) {
    return failure("VALIDATION", "No matching bank entry.", { reference: ["No matching bank entry."] });
  }
  const verified = verifyBank(payment.id);
  if ("error" in verified) {
    return verified;
  }
  line.matchedPaymentId = payment.id;
  saveMockRecords();
  return readReconciliation();
}

export function replayEvent(id: string) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const event = db.providerEvents.find((item) => item.id === id && item.organizationId === access.organizationId);
  if (!event || event.state === "applied" || event.state === "stale") {
    return failure("WEBHOOK_REJECTED", "That provider event is stale.", { event: ["stale"] });
  }
  return readReconciliation();
}
