import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const FIELD_TYPES = ["short", "long", "yesno", "date", "choice", "signature"] as const;
export const FIELD_PURPOSES = ["answer", "dateOfBirth", "guardian"] as const;
export const FORM_STATUSES = ["pending", "signed", "outdated"] as const;

export const formFieldSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(FIELD_TYPES),
  required: z.boolean().default(false),
  purpose: z.enum(FIELD_PURPOSES).default("answer"),
  options: z.array(z.string()).default([]),
});

export const formVersionSchema = z.object({
  number: z.number().int().positive(),
  publishedAt: utcDateTimeSchema,
  consentText: z.string(),
  fields: z.array(formFieldSchema),
});

export const formTemplateSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  consentText: z.string().default(""),
  fields: z.array(formFieldSchema).default([]),
  currentVersion: z.number().int().nonnegative().default(0),
  versions: z.array(formVersionSchema).default([]),
});

export const formAnswerSchema = z.object({
  fieldId: z.string().min(1),
  value: z.string(),
});

export const formSignatureSchema = z.object({
  method: z.enum(["drawn", "typed"]),
  data: z.string().min(1),
  signer: z.string().min(1),
});

export const issuedFormSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  templateId: z.string().min(1),
  versionNumber: z.number().int().positive(),
  clientId: z.string().min(1),
  bookingId: z.string().default(""),
  token: z.string().min(1),
  consentText: z.string(),
  fields: z.array(formFieldSchema),
  answers: z.array(formAnswerSchema).default([]),
  signature: formSignatureSchema.nullable().default(null),
  signedAt: utcDateTimeSchema.nullable().default(null),
  revokedAt: utcDateTimeSchema.nullable().default(null),
  expiresAt: utcDateTimeSchema.nullable().default(null),
});

const optionSchema = z.object({ id: z.string(), name: z.string() });

export const formListSchema = z.object({
  templates: z.array(z.object({ id: z.string(), name: z.string(), currentVersion: z.number() })),
  issued: z.array(z.object({
    id: z.string(),
    templateName: z.string(),
    clientId: z.string(),
    clientName: z.string(),
    bookingId: z.string(),
    status: z.enum(FORM_STATUSES),
    versionNumber: z.number(),
  })),
});

export const formTemplateViewSchema = formTemplateSchema.extend({
  canEdit: z.boolean(),
  clients: z.array(optionSchema),
  bookings: z.array(z.object({ id: z.string(), clientId: z.string(), label: z.string() })),
});

export const issuedViewSchema = issuedFormSchema.extend({
  templateName: z.string(),
  clientName: z.string(),
  status: z.enum(FORM_STATUSES),
  canPrint: z.boolean(),
});

export const signInputSchema = z.object({
  answers: z.array(formAnswerSchema).default([]),
  signer: z.string().default(""),
  signature: z.object({ method: z.enum(["drawn", "typed"]), data: z.string() }).nullable().default(null),
});

export type FormField = z.infer<typeof formFieldSchema>;
export type FormTemplate = z.infer<typeof formTemplateSchema>;
export type IssuedForm = z.infer<typeof issuedFormSchema>;
export type FormList = z.infer<typeof formListSchema>;
export type FormTemplateView = z.infer<typeof formTemplateViewSchema>;
export type IssuedView = z.infer<typeof issuedViewSchema>;
