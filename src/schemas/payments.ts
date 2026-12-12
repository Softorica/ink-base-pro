import { z } from "zod";

import { PAYMENT_STATUSES } from "@/lib/constants/payment";

export const TENDERS = ["cash", "bank", "card", "gift"] as const;
export const PAYMENT_REVIEWS = ["none", "disputed", "unmatched"] as const;

export const paymentSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  invoiceId: z.string().default(""),
  bookingId: z.string().default(""),
  branchId: z.string().default(""),
  amountMinor: z.number().int().nonnegative(),
  status: z.enum(PAYMENT_STATUSES),
  tender: z.enum(TENDERS).default("cash"),
  reference: z.string().default(""),
  bankName: z.string().default(""),
  transferDate: z.string().default(""),
  evidence: z.string().default(""),
  cashReceivedMinor: z.number().int().nonnegative().default(0),
  submittedBy: z.string().default(""),
  verifiedBy: z.string().default(""),
  review: z.enum(PAYMENT_REVIEWS).default("none"),
  refundedMinor: z.number().int().nonnegative().default(0),
  createdOn: z.string().default(""),
});

export const ledgerEntrySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  paymentId: z.string().min(1),
  at: z.string().min(1),
  actorId: z.string().default(""),
  amountMinor: z.number().int(),
  tender: z.enum(TENDERS),
  memo: z.string().default("posted"),
});

export const paymentViewSchema = paymentSchema.extend({
  clientName: z.string(),
  invoiceNumber: z.string(),
  dueMinor: z.number().int(),
  currency: z.string(),
  changeMinor: z.number().int(),
  submitterName: z.string(),
  verifierName: z.string(),
  canVerify: z.boolean(),
  reviewMessage: z.string().default(""),
  connectEnabled: z.boolean(),
});

export const collectContextSchema = z.object({
  invoiceId: z.string(),
  bookingId: z.string(),
  clientName: z.string(),
  invoiceNumber: z.string(),
  dueMinor: z.number().int(),
  currency: z.string(),
  connectEnabled: z.boolean(),
  tenders: z.object({
    cash: z.boolean(),
    bank: z.boolean(),
    card: z.boolean(),
    bankInstructions: z.string(),
  }).default({ cash: true, bank: true, card: true, bankInstructions: "" }),
  invoices: z.array(z.object({ id: z.string(), label: z.string(), dueMinor: z.number().int() })),
});

export type Payment = z.infer<typeof paymentSchema>;
export type LedgerEntry = z.infer<typeof ledgerEntrySchema>;
export type PaymentView = z.infer<typeof paymentViewSchema>;
export type CollectContext = z.infer<typeof collectContextSchema>;
