import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { commissionStatementSchema } from "@/schemas/finance-ops";

const viewSchema = z.object({
  statements: z.array(commissionStatementSchema.extend({ artistName: z.string() })),
  canApprove: z.boolean(),
});

export function fetchCommissions() {
  return apiRequest("/commissions").then((result) => viewSchema.parse(result.data));
}

export function approveStatement(id: string) {
  return apiRequest(`/commissions/${id}/approve`, { method: "POST", body: {} });
}

export function markStatementPaid(id: string) {
  return apiRequest(`/commissions/${id}/paid`, { method: "POST", body: {} });
}
