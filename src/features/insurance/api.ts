import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { claimSchema, policySchema } from "@/schemas/finance-ops";

const viewSchema = z.object({
  policies: z.array(policySchema),
  claims: z.array(claimSchema),
  reminders: z.array(policySchema),
});

export type PolicyInput = { carrier: string; policyNumber: string; coverage: string; startsOn: string; expiresOn: string; documentName: string };

export function fetchInsurance() {
  return apiRequest("/insurance").then((result) => viewSchema.parse(result.data));
}

export function savePolicy(id: string, input: PolicyInput) {
  return apiRequest(`/insurance/${id}`, { method: "POST", body: input }).then((result) => policySchema.parse(result.data));
}
