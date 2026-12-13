import { connectAccountSchema, connectRequestSchema } from "@/schemas/connect";
import { organizationSchema } from "@/schemas/entities";
import { subscriptionSchema } from "@/schemas/subscription";

const rows = [
  ["org_pine", "Pine Street Tattoo", "trial", "plan_studio", 2, 1, 40, 18],
  ["org_lane", "Lane & Needle", "active", "plan_solo", 1, 1, 12, 6],
  ["org_copper", "Copperline", "suspended", "plan_multi", 8, 2, 90, 40],
  ["org_west", "Westshore Ink", "active", "plan_studio", 4, 1, 55, 22],
  ["org_anchor", "Bright Anchor", "trial", "plan_solo", 1, 1, 8, 3],
  ["org_oak", "Oakroom Tattoo", "active", "plan_studio", 3, 1, 33, 14],
  ["org_fable", "Fable & Co.", "active", "plan_multi", 6, 2, 70, 28],
  ["org_redbird", "Redbird Studio", "active", "plan_solo", 1, 1, 15, 9],
] as const;

export const summaryOrganizations = rows.map(([id, name, tenantState, , seats, branches, clients, bookings]) => organizationSchema.parse({
  id,
  ownerType: "business",
  legalName: name,
  displayName: name,
  status: tenantState === "suspended" ? "suspended" : "active",
  tenantState,
  summaryOnly: true,
  usageClients: clients,
  usageBookings: bookings,
  usageSeats: seats,
  usageBranches: branches,
  seatQuota: seats,
  branchQuota: branches,
  trialEndsOn: tenantState === "trial" ? "2027-01-15" : "",
}));

const planPrice: Record<string, number> = { plan_solo: 4900, plan_studio: 9900, plan_multi: 19900 };

export const summarySubscriptions = rows.map(([id, , tenantState, planId], index) => subscriptionSchema.parse({
  id: `sub_${id.replace("org_", "")}`,
  organizationId: id,
  planId,
  priceMinor: planPrice[planId] ?? 0,
  currency: "USD",
  status: id === "org_oak" ? "past_due" : tenantState === "trial" ? "active" : "active",
  checkoutResult: "success",
  action: tenantState === "trial" ? "trial" : "checkout",
  renewalOn: "2027-01-20",
  billingEmail: `billing${index}@example.com`,
}));

export const summaryConnect = [
  connectAccountSchema.parse({ id: "con_pine", organizationId: "org_pine", status: "pending" }),
  connectAccountSchema.parse({ id: "con_lane", organizationId: "org_lane", status: "requirements_pending" }),
  connectAccountSchema.parse({ id: "con_oak", organizationId: "org_oak", status: "not_started" }),
];

export const summaryRequests = [
  connectRequestSchema.parse({ id: "creq_nl", organizationId: "org_northline", createdAt: "2026-12-01T15:00:00Z" }),
  connectRequestSchema.parse({ id: "creq_pine", organizationId: "org_pine", status: "queued", createdAt: "2026-12-02T15:00:00Z" }),
  connectRequestSchema.parse({ id: "creq_lane", organizationId: "org_lane", status: "remediation", message: "Bank letter needed", createdAt: "2026-11-20T15:00:00Z" }),
  connectRequestSchema.parse({ id: "creq_oak", organizationId: "org_oak", status: "approved", createdAt: "2026-11-12T15:00:00Z" }),
];
