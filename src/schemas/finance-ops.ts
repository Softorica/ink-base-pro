import { z } from "zod";

export const EXPENSE_CATEGORIES = ["supplies", "rent", "utilities", "marketing", "other"] as const;

export const expenseSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  branchId: z.string().min(1),
  category: z.enum(EXPENSE_CATEGORIES),
  vendor: z.string().min(1),
  amountMinor: z.number().int().positive(),
  spentOn: z.string().min(1),
  receiptName: z.string().default(""),
  receiptBytes: z.number().int().nonnegative().default(0),
});

export const commissionStatementSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  artistId: z.string().min(1),
  period: z.string().min(1),
  rateBps: z.number().int().nonnegative(),
  baseMinor: z.number().int().nonnegative(),
  commissionMinor: z.number().int().nonnegative(),
  status: z.enum(["open", "approved"]),
  paidOn: z.string().default(""),
});

export const policySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  carrier: z.string().min(1),
  policyNumber: z.string().min(1),
  coverage: z.string().min(1),
  startsOn: z.string().min(1),
  expiresOn: z.string().min(1),
  documentName: z.string().default(""),
});

export const claimSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  policyId: z.string().min(1),
  openedOn: z.string().min(1),
  summary: z.string().min(1),
  status: z.enum(["open", "closed"]),
});

export const dayCloseSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  branchId: z.string().min(1),
  day: z.string().min(1),
  expectedMinor: z.number().int(),
  countedMinor: z.number().int().nonnegative(),
  reason: z.string().default(""),
  closed: z.boolean(),
});

export type Expense = z.infer<typeof expenseSchema>;
export type CommissionStatement = z.infer<typeof commissionStatementSchema>;
export type Policy = z.infer<typeof policySchema>;
export type Claim = z.infer<typeof claimSchema>;
export type DayClose = z.infer<typeof dayCloseSchema>;
