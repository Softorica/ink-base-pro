import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const PROJECT_STATUSES = ["planning", "in_progress", "awaiting_client_approval", "approved"] as const;
export const MAX_REFERENCE_BYTES = 10 * 1024 * 1024;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

const commentSchema = z.object({
  id: z.string().min(1),
  at: utcDateTimeSchema,
  authorId: z.string().min(1),
  body: z.string().min(1),
});

const designSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  hash: z.string().min(1),
  notes: z.string().default(""),
  shared: z.boolean().default(false),
  comments: z.array(commentSchema).default([]),
});

const referenceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  size: z.number().int().nonnegative(),
  shared: z.boolean().default(false),
});

const sessionSchema = z.object({
  id: z.string().min(1),
  bookingId: z.string().min(1),
  done: z.boolean().default(false),
});

const milestoneSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  done: z.boolean().default(false),
});

const historySchema = z.object({
  at: utcDateTimeSchema,
  actorId: z.string().min(1),
  reason: z.string(),
});

const approvalSchema = z.object({
  versionId: z.string().min(1),
  hash: z.string().min(1),
  approverId: z.string().min(1),
  at: utcDateTimeSchema,
});

export const projectSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  clientId: z.string().min(1),
  artistId: z.string().min(1),
  style: z.string().min(1),
  size: z.string().min(1),
  placement: z.string().min(1),
  estimateMinor: z.number().int().nonnegative(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  status: z.enum(PROJECT_STATUSES),
  milestones: z.array(milestoneSchema).default([]),
  references: z.array(referenceSchema).default([]),
  sessions: z.array(sessionSchema).default([]),
  designs: z.array(designSchema).default([]),
  history: z.array(historySchema).default([]),
  approval: approvalSchema.nullable().default(null),
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectDraft = z.input<typeof projectSchema>;
export type ProjectDesign = z.infer<typeof designSchema>;

export function mockVersionHash(projectId: string, number: number, notes: string) {
  let hash = 2166136261;
  const raw = `${projectId}:${number}:${notes}`;
  for (let index = 0; index < raw.length; index += 1) {
    hash ^= raw.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `h${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

const optionSchema = z.object({ id: z.string(), name: z.string() });

export const projectInputSchema = z.object({
  clientId: z.string(),
  style: z.string(),
  size: z.string(),
  placement: z.string(),
  estimate: z.string(),
});

export function projectFieldErrors(input: z.infer<typeof projectInputSchema>) {
  const fields: Record<string, string[]> = {};
  if (!input.clientId) {
    fields.clientId = ["clientRequired"];
  }
  if (!input.style.trim()) {
    fields.style = ["styleRequired"];
  }
  if (!input.size.trim()) {
    fields.size = ["sizeRequired"];
  }
  if (!input.placement.trim()) {
    fields.placement = ["placementRequired"];
  }
  if (!/^\d+$/.test(input.estimate.trim())) {
    fields.estimate = ["estimateWhole"];
  }
  return fields;
}

export const projectSummarySchema = z.object({
  id: z.string(),
  clientId: z.string(),
  clientName: z.string(),
  style: z.string(),
  placement: z.string(),
  size: z.string(),
  status: z.enum(PROJECT_STATUSES),
  artistId: z.string(),
  artistName: z.string(),
  nextSession: z.string(),
});

export const projectListSchema = z.object({
  projects: z.array(projectSummarySchema),
  clients: z.array(optionSchema),
  artists: z.array(optionSchema),
});

const sessionViewSchema = sessionSchema.extend({
  startsAt: z.string(),
  status: z.string(),
});

const historyViewSchema = historySchema.extend({ actorName: z.string() });

const artistOptionSchema = z.object({ id: z.string(), name: z.string() });

export const projectDetailSchema = projectSchema.extend({
  clientName: z.string(),
  artistName: z.string(),
  sessions: z.array(sessionViewSchema),
  history: z.array(historyViewSchema),
  sharedDesigns: z.array(designSchema),
  sharedReferences: z.array(referenceSchema),
  canReassign: z.boolean().default(false),
  artists: z.array(artistOptionSchema).default([]),
});

export const sharedMaterialsSchema = z.object({
  designs: z.array(designSchema),
  references: z.array(referenceSchema),
});

export type ProjectList = z.infer<typeof projectListSchema>;
export type ProjectDetail = z.infer<typeof projectDetailSchema>;
export type SharedMaterials = z.infer<typeof sharedMaterialsSchema>;
