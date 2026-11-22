export const PLAN_IDS = ["plan_solo", "plan_studio", "plan_multi"] as const;

export const FEATURE_IDS = [
  "bookings",
  "notes",
  "aftercare",
  "taxes",
  "calendars",
  "forms",
  "portfolio",
  "commissions",
  "permissions",
  "branchComparison",
  "inventory",
  "controls",
] as const;

export type PlanId = (typeof PLAN_IDS)[number];
export type FeatureId = (typeof FEATURE_IDS)[number];

export function isPlanId(value: string): value is PlanId {
  return PLAN_IDS.some((id) => id === value);
}

export function isFeatureId(value: string): value is FeatureId {
  return FEATURE_IDS.some((id) => id === value);
}
