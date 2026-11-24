import { z } from "zod";

export const eligibilityCellSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  serviceId: z.string().min(1),
  branchId: z.string().min(1),
  userId: z.string().min(1),
  eligible: z.boolean(),
  open: z.string().regex(/^\d{2}:\d{2}$/, "time"),
  close: z.string().regex(/^\d{2}:\d{2}$/, "time"),
});

export const eligibilitySaveSchema = z.object({
  cells: z.array(
    z.object({
      branchId: z.string().min(1),
      userId: z.string().min(1),
      eligible: z.boolean(),
      open: z.string().regex(/^\d{2}:\d{2}$/, "time"),
      close: z.string().regex(/^\d{2}:\d{2}$/, "time"),
    }),
  ),
});

export type EligibilityCell = z.infer<typeof eligibilityCellSchema>;

export const eligibilityViewSchema = z.object({
  cells: z.array(
    z.object({
      userId: z.string(),
      artistName: z.string(),
      branchId: z.string(),
      branchName: z.string(),
      eligible: z.boolean(),
      open: z.string(),
      close: z.string(),
    }),
  ),
});

export type EligibilityView = z.infer<typeof eligibilityViewSchema>;
