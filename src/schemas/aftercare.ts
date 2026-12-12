import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const aftercarePlanSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  guidance: z.string().min(1),
  followUps: z.array(z.number().int().nonnegative()).default([]),
  photoCheckIns: z.boolean().default(false),
  serviceId: z.string().default(""),
  style: z.string().default(""),
});

export const careFollowUpSchema = z.object({
  offset: z.number().int().nonnegative(),
  dueOn: z.string(),
  done: z.boolean().default(false),
});

export const careJournalSchema = z.object({
  id: z.string().min(1),
  at: utcDateTimeSchema,
  body: z.string().min(1),
});

export const carePhotoSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  size: z.number().int().nonnegative(),
  at: utcDateTimeSchema,
});

export const careRecordSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  clientId: z.string().min(1),
  projectId: z.string().default(""),
  planId: z.string().min(1),
  bookingId: z.string().default(""),
  assignedAt: utcDateTimeSchema,
  followUps: z.array(careFollowUpSchema).default([]),
  journal: z.array(careJournalSchema).default([]),
  photos: z.array(carePhotoSchema).default([]),
});

export type AftercarePlan = z.infer<typeof aftercarePlanSchema>;
export type CareRecord = z.infer<typeof careRecordSchema>;
