import { z } from "zod";

import { roleIdSchema } from "@/schemas/common";

export const workspaceBranchSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
});

export const workspaceMembershipSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  organizationId: z.string().min(1),
  organizationName: z.string().min(1),
  ownerType: z.enum(["individual", "business"]),
  organizationStatus: z.string().min(1),
  role: roleIdSchema,
  branchScope: z.string().min(1).nullable(),
  branchId: z.string().min(1),
  branchName: z.string().min(1),
  branches: z.array(workspaceBranchSchema).min(1),
  status: z.string().min(1),
});

export const devAccountSchema = z.object({
  email: z.string().min(1),
  userId: z.string().min(1),
  state: z.enum(["ready", "mfa", "unverified", "locked", "blocked"]),
});

export type WorkspaceMembership = z.infer<typeof workspaceMembershipSchema>;
export type DevAccount = z.infer<typeof devAccountSchema>;
