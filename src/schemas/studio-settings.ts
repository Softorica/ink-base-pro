import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const TEMPLATE_EVENTS = ["booking-confirmed", "reminder", "cancellation", "invoice-sent", "payment-receipt", "aftercare", "form-request"] as const;

export const messageTemplateSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  event: z.enum(TEMPLATE_EVENTS),
  subject: z.string().default(""),
  body: z.string().default(""),
  version: z.number().int().positive().default(1),
  status: z.enum(["draft", "published"]).default("draft"),
  emailOn: z.boolean().default(true),
  inAppOn: z.boolean().default(true),
  transactional: z.boolean().default(true),
});

export const mailDomainSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  domain: z.string().default(""),
  fromAddress: z.string().default(""),
  replyTo: z.string().default(""),
  status: z.enum(["unverified", "dns", "spf", "dkim", "verified"]).default("unverified"),
});

export const deliverySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  event: z.string().min(1),
  to: z.string().default(""),
  status: z.enum(["sent", "failed", "bounced"]),
  summary: z.string().default(""),
  at: utcDateTimeSchema,
});

export const studioPrefSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  receiptHeader: z.string().default(""),
  receiptFooter: z.string().default(""),
  defaultDepositPercent: z.number().int().min(0).max(100).default(20),
  keepDeposit: z.boolean().default(true),
  requiredTemplateIds: z.array(z.string()).default([]),
  paymentRetentionMonths: z.number().int().positive().default(84),
  notificationsEnabled: z.boolean().default(false),
});

export const integrationSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  provider: z.enum(["calendar", "accounting", "sms"]),
  connected: z.boolean().default(false),
  scopes: z.array(z.string()).default([]),
});

export const apiKeySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  prefix: z.string().min(1),
  scopes: z.array(z.string()).default([]),
  revoked: z.boolean().default(false),
});

export const hookEndpointSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  url: z.string().min(1),
  status: z.enum(["delivered", "failed", "retrying"]).default("delivered"),
  attempts: z.number().int().nonnegative().default(1),
});

export type MessageTemplate = z.infer<typeof messageTemplateSchema>;
