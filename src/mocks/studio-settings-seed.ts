import { apiKeySchema, deliverySchema, hookEndpointSchema, integrationSchema, mailDomainSchema, messageTemplateSchema, studioPrefSchema, TEMPLATE_EVENTS } from "@/schemas/studio-settings";

const transactional = new Set(["booking-confirmed", "reminder", "cancellation", "invoice-sent", "payment-receipt", "form-request"]);

function templatesFor(organizationId: string, prefix: string) {
  return TEMPLATE_EVENTS.map((event) => messageTemplateSchema.parse({
    id: `tpl_${prefix}_${event}`,
    organizationId,
    event,
    subject: event,
    body: `Hello {{client.first_name}} from {{studio.name}}.`,
    version: 1,
    status: "published",
    transactional: transactional.has(event),
  }));
}

export const messageTemplates = [...templatesFor("org_harbor", "hb"), ...templatesFor("org_northline", "nl")];

export const mailDomains = [
  mailDomainSchema.parse({ id: "dom_nl", organizationId: "org_northline", domain: "northline.example", fromAddress: "Northline Ink <studio@northline.example>", replyTo: "hello@northline.example", status: "verified" }),
  mailDomainSchema.parse({ id: "dom_hb", organizationId: "org_harbor", domain: "harborandco.example", fromAddress: "Harbor and Co <studio@harborandco.example>", replyTo: "hello@harborandco.example", status: "unverified" }),
];

export const deliveries = [
  deliverySchema.parse({ id: "del_hb_1", organizationId: "org_harbor", event: "booking-confirmed", to: "noah.bennett@example.com", status: "sent", summary: "Sent", at: "2026-12-10T15:00:00Z" }),
  deliverySchema.parse({ id: "del_hb_2", organizationId: "org_harbor", event: "invoice-sent", to: "harper.quinn@example.com", status: "sent", summary: "Sent", at: "2026-12-11T15:00:00Z" }),
  deliverySchema.parse({ id: "del_hb_3", organizationId: "org_harbor", event: "reminder", to: "eden.brooks@example.com", status: "bounced", summary: "Mailbox bounced", at: "2026-12-12T15:00:00Z" }),
  deliverySchema.parse({ id: "del_nl_1", organizationId: "org_northline", event: "booking-confirmed", to: "alex.rivera@example.com", status: "sent", summary: "Sent", at: "2026-12-10T15:00:00Z" }),
];

export const studioPrefs = [
  studioPrefSchema.parse({ id: "pref_nl", organizationId: "org_northline", receiptHeader: "Northline Ink", receiptFooter: "Thank you.", defaultDepositPercent: 20 }),
  studioPrefSchema.parse({ id: "pref_hb", organizationId: "org_harbor", receiptHeader: "Harbor and Co.", receiptFooter: "Thank you.", defaultDepositPercent: 20 }),
];

export const integrations = [
  integrationSchema.parse({ id: "int_hb_cal", organizationId: "org_harbor", provider: "calendar", connected: true, scopes: ["calendar.read"] }),
  integrationSchema.parse({ id: "int_hb_acc", organizationId: "org_harbor", provider: "accounting", connected: true, scopes: ["invoices.export"] }),
  integrationSchema.parse({ id: "int_hb_sms", organizationId: "org_harbor", provider: "sms", connected: false, scopes: ["sms.send"] }),
  integrationSchema.parse({ id: "int_nl_cal", organizationId: "org_northline", provider: "calendar", connected: true, scopes: ["calendar.read"] }),
  integrationSchema.parse({ id: "int_nl_acc", organizationId: "org_northline", provider: "accounting", connected: true, scopes: ["invoices.export"] }),
  integrationSchema.parse({ id: "int_nl_sms", organizationId: "org_northline", provider: "sms", connected: false, scopes: ["sms.send"] }),
];

export const apiKeys = [
  apiKeySchema.parse({ id: "key_hb_1", organizationId: "org_harbor", name: "Front desk", prefix: "ink_live_ab12", scopes: ["bookings.read"] }),
  apiKeySchema.parse({ id: "key_hb_2", organizationId: "org_harbor", name: "Accounting", prefix: "ink_live_cd34", scopes: ["invoices.read"] }),
  apiKeySchema.parse({ id: "key_nl_1", organizationId: "org_northline", name: "Front desk", prefix: "ink_live_ef56", scopes: ["bookings.read"] }),
  apiKeySchema.parse({ id: "key_nl_2", organizationId: "org_northline", name: "Accounting", prefix: "ink_live_gh78", scopes: ["invoices.read"] }),
];

export const hookEndpoints = [
  hookEndpointSchema.parse({ id: "hook_hb", organizationId: "org_harbor", url: "https://hooks.harborandco.example/ink", status: "failed", attempts: 2 }),
  hookEndpointSchema.parse({ id: "hook_nl", organizationId: "org_northline", url: "https://hooks.northline.example/ink", status: "delivered", attempts: 1 }),
];
