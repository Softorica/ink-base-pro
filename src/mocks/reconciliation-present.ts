import type { RoleId } from "@/lib/constants/roles";
import { can } from "@/lib/permissions";
import { bankReview } from "@/mocks/bank-policy";
import { db } from "@/mocks/db";
import { presentInvoice } from "@/mocks/invoice-present";
import type { Payment } from "@/schemas/payments";

function remaining(payment: Payment) {
  if (payment.status !== "verified" && payment.status !== "partially_refunded") {
    return 0;
  }
  return Math.max(0, payment.amountMinor - payment.refundedMinor);
}

export function refundablePayments(organizationId: string, invoiceId: string) {
  return db.payments.filter((item) => item.organizationId === organizationId && item.invoiceId === invoiceId && remaining(item) > 0);
}

export function statementState(reference: string, organizationId: string, matchedPaymentId: string) {
  const copies = db.statementLines.filter((item) => item.organizationId === organizationId && item.reference === reference).length;
  if (copies > 1) {
    return "duplicate" as const;
  }
  if (matchedPaymentId) {
    return "matched" as const;
  }
  const pending = db.payments.some((item) => item.organizationId === organizationId && item.tender === "bank" && item.status === "pending" && item.reference === reference);
  return pending ? "ready" as const : "unmatched" as const;
}

export function presentReconciliation(organizationId: string, role: RoleId, userId: string) {
  const invoices = db.invoices
    .filter((item) => item.organizationId === organizationId && item.number)
    .map((item) => {
      const view = presentInvoice(item);
      return {
        id: item.id,
        number: item.number,
        refundableMinor: refundablePayments(organizationId, item.id).reduce((sum, payment) => sum + remaining(payment), 0),
        dueMinor: view.dueMinor,
      };
    });
  return {
    invoices,
    creditNotes: db.creditNotes.filter((item) => item.organizationId === organizationId).map((item) => ({
      id: item.id,
      number: item.number,
      invoiceId: item.invoiceId,
      invoiceNumber: db.invoices.find((invoice) => invoice.id === item.invoiceId)?.number ?? "",
      amountMinor: item.amountMinor,
      reason: item.reason,
    })),
    ledger: db.ledger.filter((item) => item.organizationId === organizationId).map((item) => ({
      id: item.id,
      memo: item.memo,
      amountMinor: item.amountMinor,
      tender: item.tender,
    })),
    events: db.providerEvents.filter((item) => item.organizationId === organizationId).map((item) => ({
      id: item.id,
      label: item.label,
      state: item.state,
    })),
    disputes: db.disputes.filter((item) => item.organizationId === organizationId).map((item) => ({
      id: item.id,
      amountMinor: item.amountMinor,
      label: "Charged-back portion",
    })),
    statements: db.statementLines.filter((item) => item.organizationId === organizationId).map((item) => ({
      id: item.id,
      reference: item.reference,
      amountMinor: item.amountMinor,
      state: statementState(item.reference, organizationId, item.matchedPaymentId),
      canMatch: statementState(item.reference, organizationId, item.matchedPaymentId) === "ready" && can(role, "studio.reconciliation") && bankReview(role, userId, organizationId, db.payments.find((payment) => payment.reference === item.reference)?.submittedBy ?? "").ok,
    })),
  };
}
