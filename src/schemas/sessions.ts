import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const QUEUE_STATUSES = ["expected", "checked_in", "in_session", "completed", "no_show"] as const;
export const SESSION_STATUSES = ["checked_in", "running", "paused", "finished"] as const;

export const sessionSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  bookingId: z.string().min(1),
  artistId: z.string().min(1),
  consentTemplateId: z.string().default(""),
  consentVersion: z.number().int().nonnegative().default(0),
  status: z.enum(SESSION_STATUSES),
  checkedInAt: utcDateTimeSchema.nullable().default(null),
  startedAt: utcDateTimeSchema.nullable().default(null),
  pausedAt: utcDateTimeSchema.nullable().default(null),
  finishedAt: utcDateTimeSchema.nullable().default(null),
  pausedMs: z.number().int().nonnegative().default(0),
  notes: z.string().default(""),
  materials: z.array(z.string()).default([]),
});

export const arrivalSchema = z.object({
  bookingId: z.string(),
  clientName: z.string(),
  artistName: z.string(),
  station: z.string(),
  startsAt: z.string(),
  status: z.enum(QUEUE_STATUSES),
  consent: z.enum(["", "pending", "signed", "outdated"]),
});

export const receptionSchema = z.object({
  arrivals: z.array(arrivalSchema),
  stations: z.array(z.string()),
  clients: z.array(z.object({ id: z.string(), name: z.string() })),
});

export const sessionViewSchema = sessionSchema.extend({
  clientName: z.string(),
  artistName: z.string(),
  station: z.string(),
  bookingStatus: z.string(),
  projectId: z.string(),
  queueStatus: z.enum(QUEUE_STATUSES),
  live: z.boolean(),
  lots: z.array(z.object({ id: z.string(), code: z.string(), units: z.number().int(), expiresOn: z.string(), expired: z.boolean() })).default([]),
  links: z.array(z.object({ lotId: z.string(), code: z.string(), units: z.number().int() })).default([]),
});

export type SessionRecord = z.infer<typeof sessionSchema>;
export type ReceptionView = z.infer<typeof receptionSchema>;
export type SessionView = z.infer<typeof sessionViewSchema>;
