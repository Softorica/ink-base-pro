import { z } from "zod";

export const planSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  seats: z.number().int().positive(),
  branches: z.number().int().positive(),
  trialDays: z.number().int().nonnegative(),
  monthlyPriceCents: z.number().int().nonnegative(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  features: z.array(z.string().min(1)),
  sample: z.literal(true),
});

export type Plan = z.infer<typeof planSchema>;
