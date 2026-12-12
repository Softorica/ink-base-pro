import { can } from "@/lib/permissions";
import { denied, failure } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import { activateSubscription, recordCheckout, subscriptionForOrg } from "@/mocks/subscription-store";
import { useSessionStore } from "@/stores/session-store";

const BLOCKED = "This plan does not cover the branches and seats in use.";
const CHALLENGE = "Complete the card challenge.";
const WAITING = "A verified event has not arrived for this checkout.";

function gate() {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.subscription")) {
    return denied();
  }
  return session;
}

function usage(organizationId: string) {
  return {
    branches: db.branches.filter((item) => item.organizationId === organizationId).length,
    seats: db.memberships.filter((item) => item.organizationId === organizationId && item.status === "active").length,
  };
}

function present(organizationId: string) {
  const row = subscriptionForOrg(organizationId);
  const plan = db.plans.find((item) => item.id === row?.planId);
  const used = usage(organizationId);
  return {
    planId: row?.planId ?? "",
    planName: plan?.name ?? "",
    status: row?.status ?? "inactive",
    checkoutResult: row?.checkoutResult ?? "idle",
    pendingPlanId: row?.pendingPlanId ?? "",
    renewalOn: row?.renewalOn ?? "",
    billingEmail: row?.billingEmail ?? "",
    branchesUsed: used.branches,
    seatsUsed: used.seats,
    branchQuota: plan?.branches ?? 0,
    seatQuota: plan?.seats ?? 0,
    dunning: row?.status === "past_due",
    invoices: db.platformInvoices.filter((item) => item.organizationId === organizationId),
    plans: db.plans.map((item) => ({ id: item.id, name: item.name, seats: item.seats, branches: item.branches, monthlyPriceCents: item.monthlyPriceCents })),
  };
}

export function handleSubscription(path: string, method: string, body: unknown) {
  const session = gate();
  if ("error" in session) {
    return session;
  }
  const action = new URL(path, "http://mock.local").pathname.split("/").filter(Boolean)[1] ?? "";
  if (method === "GET") {
    return { data: present(session.organizationId) };
  }
  if (method === "POST" && action === "change") {
    return changePlan(session.organizationId, session.userId, body);
  }
  if (method === "POST" && action === "activate") {
    const row = activateSubscription(session.userId, session.organizationId);
    if (!row) {
      return failure("WEBHOOK_REJECTED", WAITING, { billing: [WAITING] });
    }
    return { data: present(session.organizationId) };
  }
  return failure("NOT_FOUND", "That subscription action was not found.", { id: ["Unknown id"] });
}

function changePlan(organizationId: string, userId: string, body: unknown) {
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const plan = db.plans.find((item) => item.id === String(record.planId ?? ""));
  const current = subscriptionForOrg(organizationId);
  if (!plan || !current) {
    return failure("VALIDATION", "Choose a plan.", { planId: ["Choose a plan."] });
  }
  const used = usage(organizationId);
  if (used.branches > plan.branches || used.seats > plan.seats) {
    return failure("VALIDATION", BLOCKED, { planId: [BLOCKED] });
  }
  if (record.challenge !== true) {
    return failure("VALIDATION", CHALLENGE, { challenge: [CHALLENGE] });
  }
  recordCheckout({ userId, organizationId, planId: plan.id, billingEmail: current.billingEmail, action: "checkout", mode: "change" });
  return { data: present(organizationId) };
}
