import { z } from "zod";

export const QUOTE_STATUSES = ["draft", "sent", "accepted", "expired"] as const;

export const quoteLineSchema = z.object({
  id: z.string().min(1),
  serviceId: z.string().default(""),
  quantity: z.number().int().positive(),
  rateMinor: z.number().int().nonnegative(),
  discountMinor: z.number().int().nonnegative().default(0),
});

export const quoteSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  clientId: z.string().default(""),
  inquiryId: z.string().default(""),
  taxProfileId: z.string().default(""),
  status: z.enum(QUOTE_STATUSES),
  validUntil: z.string().default(""),
  lines: z.array(quoteLineSchema).default([]),
});

const optionSchema = z.object({ id: z.string(), name: z.string() });

export const quoteViewSchema = quoteSchema.extend({
  clientName: z.string(),
  inquiryName: z.string(),
  subtotal: z.number().int(),
  discount: z.number().int(),
  taxMinor: z.number().int(),
  total: z.number().int(),
  currency: z.string(),
});

export const quoteFormSchema = z.object({
  clients: z.array(optionSchema),
  services: z.array(optionSchema.extend({ rateMinor: z.number().int() })),
  taxes: z.array(optionSchema),
  draft: quoteViewSchema,
});

export type Quote = z.infer<typeof quoteSchema>;
export type QuoteView = z.infer<typeof quoteViewSchema>;
export type QuoteForm = z.infer<typeof quoteFormSchema>;
