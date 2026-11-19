import type { Service } from "@/schemas/entities";

export const services = [
  {
    id: "svc_flash",
    organizationId: "org_northline",
    name: "Flash tattoo",
    durationMinutes: 60,
    pricingMode: "fixed",
    price: { amountMinor: 15000, currency: "USD" },
  },
  {
    id: "svc_custom",
    organizationId: "org_harbor",
    name: "Custom piece",
    durationMinutes: 180,
    pricingMode: "estimate",
    price: { amountMinor: 40000, currency: "USD" },
  },
] as const satisfies readonly Service[];
