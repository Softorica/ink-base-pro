import type { Plan } from "@/schemas/plan";

export const plans = [
  {
    id: "plan_solo",
    name: "Solo",
    seats: 1,
    branches: 1,
    trialDays: 14,
    monthlyPriceCents: 4900,
    currency: "USD",
    features: ["bookings", "notes", "aftercare", "taxes"],
    sample: true,
  },
  {
    id: "plan_studio",
    name: "Studio",
    seats: 5,
    branches: 1,
    trialDays: 14,
    monthlyPriceCents: 9900,
    currency: "USD",
    features: ["calendars", "forms", "portfolio", "commissions"],
    sample: true,
  },
  {
    id: "plan_multi",
    name: "Multi-branch",
    seats: 15,
    branches: 3,
    trialDays: 14,
    monthlyPriceCents: 19900,
    currency: "USD",
    features: ["permissions", "branchComparison", "inventory", "controls"],
    sample: true,
  },
] as const satisfies readonly Plan[];
