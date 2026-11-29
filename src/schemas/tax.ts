import { z } from "zod";

export const TAX_STATUSES = ["draft", "published", "archived"] as const;

export const taxProfileSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  jurisdiction: z.string().min(1),
  rateBps: z.number().int().nonnegative(),
  inclusive: z.boolean().default(false),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  effectiveTo: z.string().default(""),
  exemption: z.boolean().default(false),
  status: z.enum(TAX_STATUSES),
  version: z.number().int().positive().default(1),
});

export const taxInputSchema = z.object({
  name: z.string(),
  jurisdiction: z.string(),
  rate: z.string(),
  inclusive: z.boolean().default(false),
  effectiveFrom: z.string(),
  effectiveTo: z.string().default(""),
  exemption: z.boolean().default(false),
  publish: z.boolean().default(false),
});

export const taxListSchema = z.object({
  profiles: z.array(taxProfileSchema.extend({ rateLabel: z.string() })),
});

export type TaxProfile = z.infer<typeof taxProfileSchema>;
export type TaxInput = z.infer<typeof taxInputSchema>;
export type TaxList = z.infer<typeof taxListSchema>;
