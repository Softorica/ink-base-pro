import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const LEAD_STAGES = ["new", "contacted", "consultation_offered", "quoted", "booked", "lost"] as const;

export const MAX_INQUIRY_FILES = 5;
export const MAX_INQUIRY_BYTES = 10 * 1024 * 1024;
export const INQUIRY_RATE_LIMIT = 3;
export const INQUIRY_RATE_WINDOW_MS = 60 * 60 * 1000;

export type LeadStage = (typeof LEAD_STAGES)[number];

const attachmentSchema = z.object({
  name: z.string().min(1),
  size: z.number().int().nonnegative(),
});

export const messageSchema = z.object({
  id: z.string().min(1),
  at: utcDateTimeSchema,
  authorId: z.string().min(1),
  body: z.string().min(1),
});

const transitionSchema = z.object({
  at: utcDateTimeSchema,
  actorId: z.string().min(1),
  from: z.enum(LEAD_STAGES),
  to: z.enum(LEAD_STAGES),
  reason: z.string().default(""),
});

export const inquiryQuoteSchema = z.object({
  amountMinor: z.number().int().nonnegative(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  validUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().default(""),
});

export const inquirySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  source: z.string().min(1),
  createdAt: utcDateTimeSchema,
  updatedAt: utcDateTimeSchema,
  consent: z.literal(true),
  stage: z.enum(LEAD_STAGES),
  name: z.string().min(1),
  email: z.email(),
  phone: z.string().min(1),
  style: z.string().default(""),
  placement: z.string().default(""),
  budgetMinor: z.number().int().nonnegative().default(0),
  description: z.string().default(""),
  attachments: z.array(attachmentSchema).default([]),
  serviceId: z.string().default(""),
  artistId: z.string().default(""),
  assignedArtistId: z.string().default(""),
  clientId: z.string().default(""),
  projectId: z.string().default(""),
  lostReason: z.string().default(""),
  quote: inquiryQuoteSchema.nullable().default(null),
  messages: z.array(messageSchema).default([]),
  transitions: z.array(transitionSchema).default([]),
});

export type Inquiry = z.infer<typeof inquirySchema>;

export const inquiryInputSchema = z.object({
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  style: z.string(),
  placement: z.string(),
  budget: z.string(),
  description: z.string(),
  attachments: z.array(attachmentSchema).default([]),
  serviceId: z.string().default(""),
  artistId: z.string().default(""),
  consent: z.boolean().default(false),
  company: z.string().default(""),
  source: z.string().default(""),
});

export type InquiryInput = z.infer<typeof inquiryInputSchema>;

export function inquiryFieldErrors(input: InquiryInput) {
  const fields: Record<string, string[]> = {};
  if (!input.name.trim()) {
    fields.name = ["nameRequired"];
  }
  if (!input.email.trim()) {
    fields.email = ["emailRequired"];
  } else if (!z.email().safeParse(input.email.trim()).success) {
    fields.email = ["emailInvalid"];
  }
  if (!input.phone.trim()) {
    fields.phone = ["phoneRequired"];
  }
  if (!input.style.trim()) {
    fields.style = ["styleRequired"];
  }
  if (!input.placement.trim()) {
    fields.placement = ["placementRequired"];
  }
  if (!/^\d+$/.test(input.budget.trim())) {
    fields.budget = ["budgetWhole"];
  }
  if (!input.description.trim()) {
    fields.description = ["descriptionRequired"];
  }
  if (!input.consent) {
    fields.consent = ["consentRequired"];
  }
  if (input.attachments.length > MAX_INQUIRY_FILES) {
    fields.attachments = ["tooManyFiles"];
  } else if (input.attachments.some((item) => item.size > MAX_INQUIRY_BYTES)) {
    fields.attachments = ["fileTooLarge"];
  }
  return fields;
}

const optionSchema = z.object({ id: z.string(), name: z.string() });

export const inquiryContextSchema = z.object({
  studioName: z.string(),
  closed: z.boolean(),
  hours: z.array(z.object({ branch: z.string(), summary: z.string() })),
  services: z.array(optionSchema),
  artists: z.array(optionSchema),
});

export const inquirySummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  source: z.string(),
  stage: z.enum(LEAD_STAGES),
  createdAt: z.string(),
});

export const inquiryListSchema = z.object({
  inquiries: z.array(inquirySummarySchema),
});

export const inquiryDetailSchema = inquirySchema.extend({
  clientName: z.string(),
  artists: z.array(optionSchema),
  services: z.array(optionSchema),
});

export type InquiryContext = z.infer<typeof inquiryContextSchema>;
export type InquiryList = z.infer<typeof inquiryListSchema>;
export type InquiryDetail = z.infer<typeof inquiryDetailSchema>;
