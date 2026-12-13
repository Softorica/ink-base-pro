import { z } from "zod";

export const subscriptionSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().default(""),
  userId: z.string().default(""),
  planId: z.string().min(1),
  pendingPlanId: z.string().default(""),
  status: z.enum(["inactive", "pending", "active", "past_due"]).default("inactive"),
  checkoutResult: z.enum(["idle", "success", "failed", "pending"]).default("idle"),
  action: z.enum(["trial", "checkout"]).default("checkout"),
  billingEmail: z.string().default(""),
  renewalOn: z.string().default(""),
  priceMinor: z.number().int().nonnegative().default(0),
  currency: z.string().regex(/^[A-Z]{3}$/).default("USD"),
});

export const platformInvoiceSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  number: z.string().min(1),
  amountMinor: z.number().int().nonnegative(),
  status: z.enum(["paid", "failed", "open"]),
  issuedOn: z.string().min(1),
});

export type Subscription = z.infer<typeof subscriptionSchema>;
export type PlatformInvoice = z.infer<typeof platformInvoiceSchema>;
