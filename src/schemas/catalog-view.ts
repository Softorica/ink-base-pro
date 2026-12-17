import { z } from "zod";

import { moneySchema, pricingModeSchema } from "@/schemas/common";
import { DEPOSIT_POLICIES, EDITOR_VISIBILITY, SERVICE_VISIBILITY, TAX_BEHAVIORS } from "@/schemas/catalog";

const addonSchema = z.object({
  id: z.string(),
  name: z.string(),
  priceDeltaMinor: z.number().int(),
  minutesDelta: z.number().int(),
  eligible: z.boolean(),
});

const historySchema = z.object({
  at: z.string(),
  actor: z.string(),
  action: z.enum(["created", "updated", "published", "archived", "restored"]),
  summary: z.string(),
});

export const serviceDetailSchema = z.object({
  id: z.string(),
  visibility: z.enum(SERVICE_VISIBILITY),
  futureBookings: z.number().int().nonnegative(),
  timeZone: z.string(),
  draft: z.object({
    templateId: z.string(),
    name: z.string(),
    pricingMode: pricingModeSchema,
    durationText: z.string(),
    priceText: z.string(),
    depositText: z.string(),
    category: z.string(),
    description: z.string(),
    visibility: z.enum(EDITOR_VISIBILITY),
    taxBehavior: z.enum(TAX_BEHAVIORS),
    depositPolicy: z.enum(DEPOSIT_POLICIES),
    bufferText: z.string(),
    noticeText: z.string().default("0"),
    percentText: z.string(),
  }),
  addons: z.array(addonSchema),
  priceRules: z.array(z.object({
    id: z.string(),
    kind: z.enum(["fixed", "hourly", "session"]),
    amountMinor: z.number().int(),
  })).default([]),
  priceHistory: z.array(z.object({
    at: z.string(),
    actor: z.string(),
    kind: z.enum(["fixed", "hourly", "session"]),
    amountMinor: z.number().int(),
  })).default([]),
  history: z.array(historySchema),
  publicPath: z.string().default(""),
});

export type ServiceDetail = z.infer<typeof serviceDetailSchema>;

export const serviceListSchema = z.object({
  categories: z.array(z.string()),
  services: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      category: z.string(),
      visibility: z.enum(SERVICE_VISIBILITY),
      durationMinutes: z.number().int(),
      pricingMode: pricingModeSchema,
      price: moneySchema,
    }),
  ),
});

export type ServiceList = z.infer<typeof serviceListSchema>;
