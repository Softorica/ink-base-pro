import { connectAccountSchema, paymentSettingsSchema } from "@/schemas/connect";

export const connectAccounts = [
  connectAccountSchema.parse({ id: "con_hb", organizationId: "org_harbor", accountId: "acct_harbor", status: "enabled", chargesEnabled: true, payoutsEnabled: true }),
  connectAccountSchema.parse({ id: "con_nl", organizationId: "org_northline", accountId: "", status: "not_started" }),
];

export const paymentSettings = [
  paymentSettingsSchema.parse({
    id: "payset_hb",
    organizationId: "org_harbor",
    bankInstructions: "Harbor and Co. Tattoo LLC, First Regional Bank, routing 125000105, reference the invoice number.",
  }),
  paymentSettingsSchema.parse({
    id: "payset_nl",
    organizationId: "org_northline",
    bankInstructions: "Northline Ink, Texas Mutual Bank, routing 111000025, reference the invoice number.",
  }),
];
