import { z } from "zod";

export const publicSlotSchema = z.object({
  date: z.string(),
  time: z.string(),
});

export const publicAvailabilitySchema = z.object({
  services: z.array(z.object({ id: z.string(), name: z.string(), durationMinutes: z.number().int(), depositLabel: z.string() })),
  artists: z.array(z.object({ id: z.string(), name: z.string(), branchIds: z.array(z.string()) })),
  branches: z.array(z.object({ id: z.string(), name: z.string() })),
  slots: z.array(publicSlotSchema),
  date: z.string(),
});

export type PublicAvailability = z.infer<typeof publicAvailabilitySchema>;

export const holdInputSchema = z.object({
  serviceId: z.string().min(1),
  artistId: z.string().min(1),
  branchId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(2, "required").max(120),
  email: z.email("email"),
  phone: z.string().trim().min(1, "phone"),
  notes: z.string().trim().max(500).default(""),
  age: z.literal(true),
});

export const holdViewSchema = z.object({
  id: z.string(),
  status: z.string(),
  depositStatus: z.string(),
  depositLabel: z.string(),
  policy: z.string(),
  feeMinor: z.number().int().nonnegative().default(0),
  depositMinor: z.number().int().nonnegative().default(0),
  expiresAt: z.string().nullable(),
  expired: z.boolean(),
  serviceName: z.string(),
  artistName: z.string(),
  branchName: z.string(),
  date: z.string(),
  time: z.string(),
  contactName: z.string(),
  tenders: z.object({
    cash: z.boolean(),
    bank: z.boolean(),
    card: z.boolean(),
    bankInstructions: z.string(),
  }).default({ cash: true, bank: true, card: true, bankInstructions: "" }),
});

export type HoldView = z.infer<typeof holdViewSchema>;

export const checkoutResultSchema = z.object({
  outcome: z.enum(["redirect", "pending", "failed", "confirmed", "cancelled"]),
  method: z.enum(["card", "bank"]).nullable(),
  bookingId: z.string(),
  depositStatus: z.string(),
  status: z.string(),
});

export type CheckoutResult = z.infer<typeof checkoutResultSchema>;
