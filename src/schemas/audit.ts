import { z } from "zod";

import { utcDateTimeSchema } from "@/schemas/common";

export const auditEntrySchema = z.object({
  id: z.string().min(1),
  actorId: z.string().min(1),
  role: z.string().min(1),
  tenantId: z.string().default(""),
  action: z.string().min(1),
  reason: z.string().min(1),
  at: utcDateTimeSchema,
  before: z.string().default(""),
  after: z.string().default(""),
});

export type AuditEntry = z.infer<typeof auditEntrySchema>;
