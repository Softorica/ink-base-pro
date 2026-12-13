import { recordAudit } from "@/mocks/audit-log";
import { denied, failure } from "@/mocks/booking-access";
import { bankReview } from "@/mocks/bank-policy";
import { db, saveMockRecords } from "@/mocks/db";
import { gate, owned, settle } from "@/mocks/payment-logic";
import { presentPayment } from "@/mocks/payment-present";

export function applyProviderEvent(id: string) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const payment = owned(id, access.organizationId);
  if (!payment || payment.tender !== "card") {
    return failure("WEBHOOK_REJECTED", "A verified payment event has not arrived for this checkout.", { payment: ["pending"] });
  }
  if (payment.status !== "initiated") {
    db.providerEvents.push({
      id: `evt_stale_${db.providerEvents.length + 1}`,
      organizationId: access.organizationId,
      paymentId: payment.id,
      label: "Repeated provider event",
      state: "stale",
    });
    saveMockRecords();
    return failure("WEBHOOK_REJECTED", "That provider event is stale.", { payment: ["stale"] });
  }
  payment.status = "verified";
  payment.verifiedBy = "provider";
  db.providerEvents.push({
    id: `evt_${payment.id}`,
    organizationId: access.organizationId,
    paymentId: payment.id,
    label: "Verified payment",
    state: "applied",
  });
  settle(payment, access.userId);
  return { data: presentPayment(payment, access.role, access.userId) };
}

function review(id: string, next: "verified" | "failed") {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const payment = owned(id, access.organizationId);
  if (!payment || payment.tender !== "bank" || payment.status !== "pending") {
    return failure("VALIDATION", "This transfer is not waiting for review.", { status: ["Not pending"] });
  }
  const review = bankReview(access.role, access.userId, access.organizationId, payment.submittedBy);
  if (!review.ok) {
    return review.message ? failure("VALIDATION", review.message, { verifier: [review.message] }) : denied();
  }
  payment.status = next;
  payment.verifiedBy = access.userId;
  recordAudit({ tenantId: access.organizationId, action: next === "verified" ? "bank-verify" : "bank-reject", reason: next === "verified" ? "Bank transfer verified" : "Bank transfer rejected", before: "pending", after: next });
  settle(payment, access.userId);
  return { data: presentPayment(payment, access.role, access.userId) };
}

export function verifyBank(id: string) {
  return review(id, "verified");
}

export function rejectBank(id: string) {
  return review(id, "failed");
}
