import { z } from "zod";

export const giftCardSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  code: z.string().min(1),
  balanceMinor: z.number().int().nonnegative(),
  version: z.number().int().nonnegative().default(1),
  clientId: z.string().default(""),
});

export const promoCreditSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  code: z.string().min(1),
  balanceMinor: z.number().int().nonnegative(),
  version: z.number().int().nonnegative().default(1),
  expiresOn: z.string().default(""),
});

export const walletSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  clientId: z.string().min(1),
  points: z.number().int().nonnegative().default(0),
  version: z.number().int().nonnegative().default(1),
});

export const loyaltyRuleSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  pointsPerDollar: z.number().int().nonnegative().default(1),
  centsPerPoint: z.number().int().nonnegative().default(1),
});

export const promotionSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  kind: z.enum(["referral", "discount"]),
  rewardMinor: z.number().int().nonnegative().default(0),
  rewardBps: z.number().int().nonnegative().default(0),
  expiresOn: z.string().default(""),
});

export type GiftCard = z.infer<typeof giftCardSchema>;
export type PromoCredit = z.infer<typeof promoCreditSchema>;
export type Wallet = z.infer<typeof walletSchema>;
export type LoyaltyRule = z.infer<typeof loyaltyRuleSchema>;
export type Promotion = z.infer<typeof promotionSchema>;
