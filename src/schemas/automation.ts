import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const RULE_EVENTS = ["booking-confirmed", "booking-completed", "invoice-overdue", "form-pending"] as const;

export const automationRuleSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  event: z.enum(RULE_EVENTS),
  conditions: z.string().default(""),
  delayHours: z.number().int().nonnegative().default(0),
  templateEvent: z.string().default("reminder"),
  channel: z.enum(["email", "in-app"]).default("email"),
  stopCondition: z.string().default("booking-cancelled"),
  status: z.enum(["draft", "enabled", "paused"]).default("draft"),
  marketing: z.boolean().default(false),
});

export const executionSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  ruleId: z.string().min(1),
  bookingId: z.string().default(""),
  status: z.enum(["scheduled", "sent", "suppressed", "skipped"]),
  summary: z.string().default(""),
  at: utcDateTimeSchema,
});

export type AutomationRule = z.infer<typeof automationRuleSchema>;
