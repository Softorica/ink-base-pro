import { z } from "zod";

import { PRICING_MODES } from "@/lib/constants/pricing";
import { ROLE_IDS } from "@/lib/constants/roles";

export const utcDateTimeSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/,
    "Expected an ISO 8601 UTC datetime",
  );

export const moneySchema = z.object({
  amountMinor: z.number().int(),
  currency: z.string().regex(/^[A-Z]{3}$/),
});

export const roleIdSchema = z.enum(ROLE_IDS);
export const pricingModeSchema = z.enum(PRICING_MODES);

export const apiSuccessSchema = <T extends z.ZodType>(data: T) =>
  z.object({
    data,
    requestId: z.string().min(1),
  });

export const apiErrorBodySchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  fields: z.record(z.string(), z.array(z.string())),
});

export const apiFailureSchema = z.object({
  error: apiErrorBodySchema,
  requestId: z.string().min(1),
});

export type Money = z.infer<typeof moneySchema>;
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>;
export type ApiSuccess<T> = { data: T; requestId: string };
export type ApiFailure = z.infer<typeof apiFailureSchema>;
