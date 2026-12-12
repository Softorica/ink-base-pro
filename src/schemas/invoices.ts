import { z } from "zod";

export const INVOICE_STATUSES = ["draft", "issued", "partial", "paid", "overdue", "void"] as const;

export const invoiceLineSchema = z.object({
  id: z.string().min(1),
  description: z.string().default(""),
  quantity: z.number().int(),
  rateMinor: z.number().int().nonnegative(),
  discountMinor: z.number().int().nonnegative().default(0),
  taxProfileId: z.string().default(""),
});

export const taxSnapshotSchema = z.object({
  taxProfileId: z.string(),
  name: z.string(),
  rateBps: z.number().int().nonnegative(),
  inclusive: z.boolean(),
  exemption: z.boolean(),
  taxMinor: z.number().int(),
});

export const invoiceSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  clientId: z.string().default(""),
  bookingId: z.string().default(""),
  projectSessionId: z.string().default(""),
  quoteId: z.string().default(""),
  number: z.string().default(""),
  status: z.enum(INVOICE_STATUSES),
  currency: z.string().default("USD"),
  dueDate: z.string().default(""),
  depositMinor: z.number().int().nonnegative().default(0),
  lines: z.array(invoiceLineSchema).default([]),
  snapshots: z.array(taxSnapshotSchema).default([]),
});

export const paymentSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  invoiceId: z.string().min(1),
  amountMinor: z.number().int().nonnegative(),
  status: z.enum(["pending", "verified"]),
});

const optionSchema = z.object({ id: z.string(), name: z.string() });

export const invoiceViewSchema = invoiceSchema.extend({
  clientName: z.string(),
  subtotal: z.number().int(),
  discount: z.number().int(),
  taxMinor: z.number().int(),
  roundingMinor: z.number().int(),
  total: z.number().int(),
  paidMinor: z.number().int(),
  dueMinor: z.number().int(),
  displayStatus: z.enum(INVOICE_STATUSES),
});

export const invoiceFormSchema = z.object({
  clients: z.array(optionSchema),
  taxes: z.array(optionSchema),
  draft: invoiceViewSchema,
});

export type Invoice = z.infer<typeof invoiceSchema>;
export type InvoiceLine = z.infer<typeof invoiceLineSchema>;
export type StudioPayment = z.infer<typeof paymentSchema>;
export type InvoiceView = z.infer<typeof invoiceViewSchema>;
export type InvoiceForm = z.infer<typeof invoiceFormSchema>;
export type TaxSnapshot = z.infer<typeof taxSnapshotSchema>;
