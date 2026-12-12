import { can } from "@/lib/permissions";
import { denied, failure } from "@/mocks/booking-access";
import { gate, owned, settle } from "@/mocks/payment-logic";
import { presentPayment } from "@/mocks/payment-present";

const SELF = "A different finance user must verify this transfer.";

export function applyProviderEvent(id: string) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const payment = owned(id, access.organizationId);
  if (!payment || payment.tender !== "card" || payment.status !== "initiated") {
    return failure("WEBHOOK_REJECTED", "A verified payment event has not arrived for this checkout.", { payment: ["pending"] });
  }
  payment.status = "verified";
  payment.verifiedBy = "provider";
  settle(payment, access.userId);
  return { data: presentPayment(payment, access.role, access.userId) };
}

function review(id: string, next: "verified" | "failed") {
  const access = gate();
  if ("error" in access || !can(access.role, "studio.bank.verify")) {
    return denied();
  }
  const payment = owned(id, access.organizationId);
  if (!payment || payment.tender !== "bank" || payment.status !== "pending") {
    return failure("VALIDATION", "This transfer is not waiting for review.", { status: ["Not pending"] });
  }
  if (payment.submittedBy === access.userId) {
    return failure("VALIDATION", SELF, { verifier: [SELF] });
  }
  payment.status = next;
  payment.verifiedBy = access.userId;
  settle(payment, access.userId);
  return { data: presentPayment(payment, access.role, access.userId) };
}

export function verifyBank(id: string) {
  return review(id, "verified");
}

export function rejectBank(id: string) {
  return review(id, "failed");
}
