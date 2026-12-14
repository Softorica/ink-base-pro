import { auditEntrySchema } from "@/schemas/audit";
import { accessReviewSchema, dataRequestSchema, flagSchema, incidentSchema, recoveryStepSchema, retentionSchema, ticketSchema, webhookSchema } from "@/schemas/governance";

export const flags = [
  flagSchema.parse({ id: "flag_loyalty", key: "loyalty", name: "Loyalty" }),
  flagSchema.parse({ id: "flag_reports", key: "reports-export", name: "Reports export" }),
];

export const webhooks = [
  webhookSchema.parse({ id: "wh_pay", provider: "payments", status: "delivered", attempts: 1, costMinor: 0, at: "2026-12-12T15:00:00Z", summary: "Payment webhook applied." }),
  webhookSchema.parse({ id: "wh_mail", provider: "email", status: "failed", attempts: 3, costMinor: 1200, at: "2026-12-12T18:00:00Z", summary: "Mailbox provider returned a timeout." }),
  webhookSchema.parse({ id: "wh_note", provider: "notifications", status: "retrying", attempts: 2, costMinor: 400, at: "2026-12-13T12:00:00Z", summary: "Push provider asked for a retry." }),
];

export const tickets = [
  ticketSchema.parse({ id: "tkt_deposit", tenantId: "org_northline", subject: "Deposit question", status: "open", priority: "high", dueAt: "2026-12-20T18:00:00Z", messages: [{ at: "2026-12-11T15:00:00Z", author: "Maya Chen", body: "A client asked how deposits are kept." }] }),
  ticketSchema.parse({ id: "tkt_calendar", tenantId: "org_harbor", subject: "Calendar sync", status: "pending", priority: "normal", dueAt: "2026-12-18T18:00:00Z", messages: [{ at: "2026-12-10T15:00:00Z", author: "Jordan Hale", body: "Capitol Hill calendar is an hour off." }] }),
];

export const incidents = [
  incidentSchema.parse({ id: "inc_mail", title: "Email delivery delay", status: "investigating", uptime: "99.95%" }),
  incidentSchema.parse({ id: "inc_pay", title: "Card webhook lag", status: "resolved", uptime: "99.99%" }),
];

export const recoverySteps = [
  recoveryStepSchema.parse({ id: "rec_backup", label: "Confirm the nightly backup completed" }),
  recoveryStepSchema.parse({ id: "rec_restore", label: "Restore a sample studio into the drill environment" }),
  recoveryStepSchema.parse({ id: "rec_check", label: "Check login, calendar, and payments after restore" }),
];

export const dataRequests = [
  dataRequestSchema.parse({ id: "dr_export", source: "studio", kind: "export", tenantId: "org_northline", subject: "Northline Ink studio export", status: "pending" }),
  dataRequestSchema.parse({ id: "dr_delete", source: "client", kind: "delete", tenantId: "org_harbor", subject: "Client deletion request", status: "pending", clientId: "cli_noah" }),
  dataRequestSchema.parse({ id: "dr_hold", source: "client", kind: "delete", tenantId: "org_northline", subject: "Juniper Cole deletion", status: "pending", clientId: "cli_juniper", legalHold: true }),
  dataRequestSchema.parse({ id: "dr_delete_nl", source: "client", kind: "delete", tenantId: "org_northline", subject: "Alex Rivera deletion", status: "pending", clientId: "cli_alex" }),
];

export const retention = [
  retentionSchema.parse({ id: "ret_clients", label: "Client profiles", months: 24 }),
  retentionSchema.parse({ id: "ret_payments", label: "Payments", months: 84 }),
  retentionSchema.parse({ id: "ret_forms", label: "Consent forms", months: 84 }),
];

export const accessReviews = [
  accessReviewSchema.parse({ id: "rev_platform", name: "platform@inkbase.example", role: "Platform admin", reviewedOn: "2026-11-01" }),
  accessReviewSchema.parse({ id: "rev_maya", name: "maya@northline.example", role: "Owner", reviewedOn: "2026-10-15" }),
  accessReviewSchema.parse({ id: "rev_jordan", name: "jordan@harborandco.example", role: "Owner", reviewedOn: "2026-10-15" }),
];

export const auditHistory = [
  auditEntrySchema.parse({ id: "aud_seed_tax", actorId: "usr_jordan", role: "owner", tenantId: "org_harbor", action: "tax-publish", reason: "Harbor tax rate published", at: "2026-11-02T15:00:00Z", before: "draft", after: "published" }),
  auditEntrySchema.parse({ id: "aud_seed_role", actorId: "usr_jordan", role: "owner", tenantId: "org_harbor", action: "role-change", reason: "Reception role confirmed", at: "2026-11-04T15:00:00Z", before: "artist", after: "receptionist" }),
  auditEntrySchema.parse({ id: "aud_seed_connect", actorId: "usr_platform", role: "platform_admin", tenantId: "org_harbor", action: "connect-status", reason: "Harbor Connect enabled by provider", at: "2026-11-06T15:00:00Z", before: "pending", after: "enabled" }),
];
