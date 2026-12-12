import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { TENDERS } from "@/schemas/payments";

const viewSchema = z.object({
  invoices: z.array(z.object({ id: z.string(), number: z.string(), refundableMinor: z.number().int(), dueMinor: z.number().int() })),
  creditNotes: z.array(z.object({ id: z.string(), number: z.string(), invoiceId: z.string(), invoiceNumber: z.string(), amountMinor: z.number().int(), reason: z.string() })),
  ledger: z.array(z.object({ id: z.string(), memo: z.string(), amountMinor: z.number().int(), tender: z.string() })),
  events: z.array(z.object({ id: z.string(), label: z.string(), state: z.string() })),
  disputes: z.array(z.object({ id: z.string(), amountMinor: z.number().int(), label: z.string() })),
  statements: z.array(z.object({ id: z.string(), reference: z.string(), amountMinor: z.number().int(), state: z.enum(["ready", "duplicate", "unmatched", "matched"]), canMatch: z.boolean() })),
});

const refundResultSchema = z.object({
  taxMinor: z.number().int(),
  lines: z.array(z.object({ tender: z.enum(TENDERS), amountMinor: z.number().int() })),
  statuses: z.array(z.string()),
});

const creditResultSchema = z.object({
  id: z.string(),
  number: z.string(),
  invoiceId: z.string(),
  invoiceNumber: z.string(),
  amountMinor: z.number().int(),
});

export type ReconciliationView = z.infer<typeof viewSchema>;
export type RefundResult = z.infer<typeof refundResultSchema>;
export type CreditResult = z.infer<typeof creditResultSchema>;

export function fetchReconciliation() {
  return apiRequest<ReconciliationView>("/reconciliation").then((result) => viewSchema.parse(result.data));
}

export function postRefund(invoiceId: string, amount: string) {
  return apiRequest<RefundResult>("/reconciliation/refunds", { method: "POST", body: { invoiceId, amount } }).then((result) => refundResultSchema.parse(result.data));
}

export function postCreditNote(invoiceId: string, amount: string) {
  return apiRequest<CreditResult>("/reconciliation/credit-notes", { method: "POST", body: { invoiceId, amount } }).then((result) => creditResultSchema.parse(result.data));
}

export function matchStatement(id: string) {
  return apiRequest<ReconciliationView>(`/reconciliation/statements/${id}/match`, { method: "POST", body: {} }).then((result) => viewSchema.parse(result.data));
}

export function replayEvent(id: string) {
  return apiRequest<ReconciliationView>(`/reconciliation/events/${id}/replay`, { method: "POST", body: {} }).then((result) => viewSchema.parse(result.data));
}
