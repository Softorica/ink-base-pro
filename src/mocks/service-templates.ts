import type { PricingMode } from "@/lib/constants/pricing";

export type ServiceTemplate = {
  id: string;
  name: string;
  summary: string;
  pricingMode: PricingMode;
  durationMinutes: number;
  priceMinor: number;
  depositMinor: number;
};

export const serviceTemplates = [
  {
    id: "free_consultation",
    name: "Free consultation",
    summary: "20 minutes, no deposit. A guest can book without a payment.",
    pricingMode: "free",
    durationMinutes: 20,
    priceMinor: 0,
    depositMinor: 0,
  },
  {
    id: "small_tattoo",
    name: "Small tattoo",
    summary: "$150 fixed, 90 minutes plus a 15-minute buffer, $50 deposit.",
    pricingMode: "fixed",
    durationMinutes: 90,
    priceMinor: 15000,
    depositMinor: 5000,
  },
  {
    id: "full_sleeve",
    name: "Full sleeve session",
    summary: "$150 per hour. Sessions often run 3 to 5 hours and need a quote.",
    pricingMode: "hourly",
    durationMinutes: 180,
    priceMinor: 15000,
    depositMinor: 0,
  },
  {
    id: "touch_up",
    name: "Touch-up",
    summary: "$60 fixed, 30 minutes. Loyalty discounts can be added later.",
    pricingMode: "fixed",
    durationMinutes: 30,
    priceMinor: 6000,
    depositMinor: 0,
  },
  {
    id: "custom_design",
    name: "Custom design consultation",
    summary: "Starting at $0. A private quote follows the reference images.",
    pricingMode: "quote_only",
    durationMinutes: 30,
    priceMinor: 0,
    depositMinor: 0,
  },
] as const satisfies readonly ServiceTemplate[];
