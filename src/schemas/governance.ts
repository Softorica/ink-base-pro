import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const flagSchema = z.object({
  id: z.string().min(1),
  key: z.enum(["loyalty", "reports-export"]),
  name: z.string().min(1),
  mode: z.enum(["on", "off", "percent", "list"]).default("on"),
  percent: z.number().int().min(0).max(100).default(0),
  plans: z.array(z.string()).default([]),
  tenants: z.array(z.string()).default([]),
  history: z.array(z.object({ at: z.string(), reason: z.string(), before: z.string(), after: z.string() })).default([]),
});

export const webhookSchema = z.object({
  id: z.string().min(1),
  provider: z.enum(["payments", "email", "notifications"]),
  status: z.enum(["delivered", "failed", "retrying"]),
  attempts: z.number().int().nonnegative(),
  costMinor: z.number().int().nonnegative(),
  at: utcDateTimeSchema,
  summary: z.string(),
});

export const ticketSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  subject: z.string().min(1),
  status: z.enum(["open", "pending", "resolved"]).default("open"),
  priority: z.enum(["low", "normal", "high"]).default("normal"),
  dueAt: utcDateTimeSchema,
  messages: z.array(z.object({ at: z.string(), author: z.string(), body: z.string() })).default([]),
});

export const incidentSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  status: z.enum(["open", "investigating", "resolved"]),
  uptime: z.string(),
});

export const recoveryStepSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  done: z.boolean().default(false),
});

export const dataRequestSchema = z.object({
  id: z.string().min(1),
  source: z.enum(["studio", "client"]),
  kind: z.enum(["export", "delete"]),
  tenantId: z.string().min(1),
  subject: z.string().min(1),
  status: z.enum(["pending", "approved", "rejected", "completed"]).default("pending"),
  legalHold: z.boolean().default(false),
  clientId: z.string().default(""),
});

export const retentionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  months: z.number().int().positive(),
});

export const accessReviewSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: z.string().min(1),
  reviewedOn: z.string().default(""),
});

export type Flag = z.infer<typeof flagSchema>;
