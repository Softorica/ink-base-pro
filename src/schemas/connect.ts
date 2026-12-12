import { z } from "zod";

export const CONNECT_STATUSES = ["not_started", "pending", "requirements_pending", "rejected", "suspended", "disconnected", "enabled"] as const;

export const connectAccountSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  accountId: z.string().default(""),
  status: z.enum(CONNECT_STATUSES).default("not_started"),
  chargesEnabled: z.boolean().default(false),
  payoutsEnabled: z.boolean().default(false),
});

export const connectRequestSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  accountId: z.string().default(""),
  status: z.enum(["queued"]).default("queued"),
  createdAt: z.string().min(1),
});

export const paymentSettingsSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  cash: z.boolean().default(true),
  bank: z.boolean().default(true),
  card: z.boolean().default(true),
  bankInstructions: z.string().default(""),
});

export type ConnectAccount = z.infer<typeof connectAccountSchema>;
export type ConnectRequest = z.infer<typeof connectRequestSchema>;
export type PaymentSettings = z.infer<typeof paymentSettingsSchema>;
