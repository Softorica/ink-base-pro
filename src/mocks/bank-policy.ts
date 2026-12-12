import type { RoleId } from "@/lib/constants/roles";
import { can } from "@/lib/permissions";
import { db } from "@/mocks/db";

export const SELF_VERIFY = "A different authorized user must verify this transfer.";

export function dualControlEnabled(organizationId: string) {
  return db.organizations.find((item) => item.id === organizationId)?.dualControlBankVerification ?? false;
}

export function hasFinanceUser(organizationId: string) {
  return db.memberships.some((item) => item.organizationId === organizationId && item.role === "finance" && item.status === "active");
}

export function canReviewBank(role: RoleId, organizationId: string) {
  if (can(role, "studio.bank.verify")) {
    return true;
  }
  return role === "owner" && !hasFinanceUser(organizationId);
}

export function bankReview(role: RoleId, userId: string, organizationId: string, submittedBy: string) {
  if (!canReviewBank(role, organizationId)) {
    return { ok: false, message: "" };
  }
  if (dualControlEnabled(organizationId) && submittedBy === userId) {
    return { ok: false, message: SELF_VERIFY };
  }
  return { ok: true, message: "" };
}
