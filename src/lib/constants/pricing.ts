export const PRICING_MODES = [
  "fixed",
  "hourly",
  "estimate",
  "free",
  "quote_only",
] as const;

export type PricingMode = (typeof PRICING_MODES)[number];
