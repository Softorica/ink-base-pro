import { z } from "zod";

import { TENDERS } from "@/schemas/payments";

export const creditNoteSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  invoiceId: z.string().min(1),
  number: z.string().min(1),
  amountMinor: z.number().int().nonnegative(),
  taxMinor: z.number().int().nonnegative().default(0),
  reason: z.string().default(""),
  issuedOn: z.string().min(1),
});

export const refundLineSchema = z.object({
  paymentId: z.string().min(1),
  tender: z.enum(TENDERS),
  amountMinor: z.number().int().nonnegative(),
});

export const refundSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  invoiceId: z.string().min(1),
  amountMinor: z.number().int().nonnegative(),
  taxMinor: z.number().int().nonnegative().default(0),
  lines: z.array(refundLineSchema).default([]),
});

export const statementLineSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  reference: z.string().min(1),
  amountMinor: z.number().int().nonnegative(),
  postedOn: z.string().min(1),
  matchedPaymentId: z.string().default(""),
});

export const disputeSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  paymentId: z.string().min(1),
  amountMinor: z.number().int().nonnegative(),
  state: z.literal("charged_back"),
});

export const providerEventSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  paymentId: z.string().default(""),
  label: z.string().min(1),
  state: z.enum(["applied", "stale"]),
});

export type CreditNote = z.infer<typeof creditNoteSchema>;
export type RefundRecord = z.infer<typeof refundSchema>;
export type StatementLine = z.infer<typeof statementLineSchema>;
export type Dispute = z.infer<typeof disputeSchema>;
export type ProviderEvent = z.infer<typeof providerEventSchema>;
