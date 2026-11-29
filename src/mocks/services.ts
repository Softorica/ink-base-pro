export const services = [
  {
    id: "svc_flash",
    organizationId: "org_northline",
    name: "Flash tattoo",
    durationMinutes: 60,
    pricingMode: "fixed",
    price: { amountMinor: 15000, currency: "USD" },
    category: "Flash",
    priceRules: [{ id: "rule_flash", kind: "fixed", amountMinor: 15000 }],
    priceHistory: [{ at: "2026-06-01T15:00:00Z", actorId: "usr_maya", kind: "fixed", amountMinor: 15000 }],
  },
  {
    id: "svc_custom",
    organizationId: "org_harbor",
    name: "Custom piece",
    durationMinutes: 180,
    pricingMode: "estimate",
    price: { amountMinor: 40000, currency: "USD" },
    category: "Custom",
    priceRules: [{ id: "rule_custom", kind: "session", amountMinor: 40000 }],
    priceHistory: [{ at: "2026-06-01T15:00:00Z", actorId: "usr_jordan", kind: "session", amountMinor: 40000 }],
  },
] as const;
