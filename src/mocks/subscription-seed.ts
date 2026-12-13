import { platformInvoiceSchema, subscriptionSchema } from "@/schemas/subscription";

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export const subscriptions = [
  subscriptionSchema.parse({
    id: "sub_hb",
    organizationId: "org_harbor",
    userId: "usr_jordan",
    planId: "plan_multi",
    status: "active",
    checkoutResult: "success",
    action: "checkout",
    billingEmail: "jordan@harborandco.example",
    renewalOn: day(30),
    priceMinor: 19900,
    currency: "USD",
  }),
  subscriptionSchema.parse({
    id: "sub_nl",
    organizationId: "org_northline",
    userId: "usr_maya",
    planId: "plan_solo",
    status: "past_due",
    checkoutResult: "success",
    action: "checkout",
    billingEmail: "maya@northline.example",
    renewalOn: day(12),
    priceMinor: 4900,
    currency: "USD",
  }),
];

export const platformInvoices = [
  platformInvoiceSchema.parse({ id: "pinv_hb_1", organizationId: "org_harbor", number: "PINV-3001", amountMinor: 19900, status: "paid", issuedOn: day(-60) }),
  platformInvoiceSchema.parse({ id: "pinv_hb_2", organizationId: "org_harbor", number: "PINV-3002", amountMinor: 19900, status: "paid", issuedOn: day(-30) }),
  platformInvoiceSchema.parse({ id: "pinv_hb_3", organizationId: "org_harbor", number: "PINV-3003", amountMinor: 19900, status: "paid", issuedOn: day(0) }),
  platformInvoiceSchema.parse({ id: "pinv_nl_1", organizationId: "org_northline", number: "PINV-2001", amountMinor: 4900, status: "failed", issuedOn: day(-5) }),
];
