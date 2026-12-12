import { db, saveMockRecords } from "@/mocks/db";
import { subscriptionSchema, type Subscription } from "@/schemas/subscription";
import { getMockScenario } from "@/stores/mock-scenario-store";

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function subscriptionForUser(userId: string) {
  return db.subscriptions.find((item) => item.userId === userId) ?? null;
}

export function subscriptionForOrg(organizationId: string) {
  return db.subscriptions.find((item) => item.organizationId === organizationId) ?? null;
}

export function toDraftPlan(row: Subscription) {
  return {
    planId: row.planId,
    billingEmail: row.billingEmail,
    action: row.action,
    result: row.checkoutResult,
    active: row.status === "active",
  };
}

export function recordCheckout(input: { userId: string; organizationId: string; planId: string; billingEmail: string; action: "trial" | "checkout"; mode: "choose" | "change" }) {
  const scenario = getMockScenario();
  const result = scenario === "error" ? "failed" : scenario === "slow" ? "pending" : "success";
  let row = input.mode === "change" ? subscriptionForOrg(input.organizationId) : subscriptionForUser(input.userId);
  if (!row) {
    row = subscriptionSchema.parse({
      id: `sub_${input.userId}`,
      organizationId: input.organizationId,
      userId: input.userId,
      planId: input.planId,
      billingEmail: input.billingEmail,
      action: input.action,
    });
    db.subscriptions.push(row);
  }
  row.billingEmail = input.billingEmail;
  row.action = input.action;
  row.checkoutResult = result;
  if (input.mode === "choose") {
    row.planId = input.planId;
    row.pendingPlanId = "";
    row.status = result === "pending" ? "pending" : "inactive";
  } else if (result === "failed") {
    row.pendingPlanId = "";
  } else {
    row.pendingPlanId = input.planId;
  }
  saveMockRecords();
  return row;
}

export function activateSubscription(userId: string, organizationId = "") {
  const row = (organizationId ? subscriptionForOrg(organizationId) : null) ?? subscriptionForUser(userId);
  if (!row || row.checkoutResult !== "success") {
    return null;
  }
  if (row.pendingPlanId) {
    row.planId = row.pendingPlanId;
    row.pendingPlanId = "";
  }
  row.status = "active";
  row.renewalOn = day(30);
  saveMockRecords();
  return row;
}

export function attachSubscription(userId: string, organizationId: string) {
  const row = subscriptionForUser(userId);
  if (row && !row.organizationId) {
    row.organizationId = organizationId;
    saveMockRecords();
  }
}
