import { z } from "zod";

import { BOOKING_STATUSES } from "@/lib/constants/booking";
import { PAYMENT_STATUSES } from "@/lib/constants/payment";
import { appointmentPolicySchema, closureSchema, hoursSchema } from "@/schemas/branch";
import { moneySchema, pricingModeSchema, roleIdSchema, utcDateTimeSchema } from "@/schemas/common";
import { messageSchema } from "@/schemas/inquiries";

export const userSchema = z.object({
  id: z.string().min(1),
  email: z.email(),
  passwordHash: z.literal("redacted"),
  verifiedAt: utcDateTimeSchema.nullable(),
  mfaStatus: z.string().min(1),
});

export const organizationSchema = z.object({
  id: z.string().min(1),
  ownerType: z.enum(["individual", "business"]),
  legalName: z.string().min(1),
  displayName: z.string().min(1),
  status: z.string().min(1),
  connectStatus: z.enum(["enabled", "not_connected"]).default("not_connected"),
  dualControlBankVerification: z.boolean().default(false),
  cancellationPolicy: z.object({
    noticeHours: z.number().int().nonnegative(),
    feeMinor: z.number().int().nonnegative(),
  }).default({ noticeHours: 48, feeMinor: 2500 }),
  tenantState: z.enum(["active", "trial", "suspended"]).default("active"),
  supportFlags: z.array(z.string()).default([]),
  seatQuota: z.number().int().nonnegative().default(0),
  branchQuota: z.number().int().nonnegative().default(0),
  featureOverrides: z.array(z.string()).default([]),
  trialEndsOn: z.string().default(""),
  usageClients: z.number().int().nonnegative().default(0),
  usageBookings: z.number().int().nonnegative().default(0),
  usageSeats: z.number().int().nonnegative().default(0),
  usageBranches: z.number().int().nonnegative().default(0),
  summaryOnly: z.boolean().default(false),
  platform: z.boolean().default(false),
  supportAccessUntil: z.string().default(""),
  supportAccessReason: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  website: z.string().default(""),
  line1: z.string().default(""),
  city: z.string().default(""),
  region: z.string().default(""),
  postalCode: z.string().default(""),
  timezone: z.string().default("America/Los_Angeles"),
  logoName: z.string().default(""),
  locale: z.string().default("en"),
});

export const branchSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  timezone: z.string().min(1),
  address: z.object({
    line1: z.string().min(1),
    city: z.string().min(1),
    region: z.string().min(1),
    postalCode: z.string().min(1),
    country: z.string().length(2),
  }),
  hours: hoursSchema,
  appointmentPolicy: appointmentPolicySchema,
  status: z.enum(["active", "disabled"]).default("active"),
  closures: z.array(closureSchema).default([]),
});

export const membershipSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  organizationId: z.string().min(1),
  role: roleIdSchema,
  branchScope: z.string().min(1).nullable(),
  status: z.string().min(1),
  commissionRateBps: z.number().int().min(0).max(10000).default(0),
});

export const roleSchema = z.object({
  id: z.string().min(1),
  key: roleIdSchema,
  name: z.string().min(1),
});

export const serviceAddonSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  priceDeltaMinor: z.number().int(),
  minutesDelta: z.number().int(),
  eligible: z.boolean(),
});

export const serviceAuditSchema = z.object({
  at: utcDateTimeSchema,
  actorId: z.string().min(1),
  action: z.enum(["created", "updated", "published", "archived", "restored"]),
  summary: z.string(),
});

export const serviceSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  durationMinutes: z.number().int().positive(),
  pricingMode: pricingModeSchema,
  price: moneySchema,
  deposit: moneySchema.optional(),
  category: z.string().min(1).default("Tattoo"),
  description: z.string().default(""),
  visibility: z.enum(["draft", "published", "hidden", "archived"]).default("published"),
  taxBehavior: z.enum(["taxable", "exempt", "included"]).default("taxable"),
  depositPolicy: z.enum(["none", "fixed", "percentage"]).default("none"),
  depositPercent: z.number().int().min(0).max(100).default(0),
  bufferMinutes: z.number().int().nonnegative().default(0),
  noticeHours: z.number().int().nonnegative().default(0),
  sortIndex: z.number().int().nonnegative().default(0),
  addons: z.array(serviceAddonSchema).default([]),
  history: z.array(serviceAuditSchema).default([]),
  priceRules: z.array(z.object({
    id: z.string().min(1),
    kind: z.enum(["fixed", "hourly", "session"]),
    amountMinor: z.number().int().nonnegative(),
  })).default([]),
  priceHistory: z.array(z.object({
    at: utcDateTimeSchema,
    actorId: z.string().min(1),
    kind: z.enum(["fixed", "hourly", "session"]),
    amountMinor: z.number().int().nonnegative(),
  })).default([]),
});

export const clientSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  displayName: z.string().min(1),
  contact: z.object({
    email: z.email(),
    phone: z.string().min(1),
  }),
  consents: z.object({
    marketing: z.boolean(),
    marketingConsent: z.boolean().default(false),
    photos: z.boolean().default(false),
    photoConsent: z.boolean().default(false),
  }),
  preferences: z.string().default(""),
  notes: z.string().default(""),
  tags: z.array(z.string()).default([]),
  archived: z.boolean().default(false),
  userId: z.string().default(""),
});

export const bookingHistorySchema = z.object({
  at: utcDateTimeSchema,
  actorId: z.string().min(1),
  action: z.enum(["created", "confirmed", "cancelled", "rescheduled", "no_show", "held", "checked_in", "completed"]),
  reason: z.string(),
});

export const bookingSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  branchId: z.string().min(1),
  clientId: z.string().min(1),
  serviceId: z.string().min(1),
  artistId: z.string().min(1),
  startsAt: utcDateTimeSchema,
  durationMinutes: z.number().int().positive(),
  status: z.enum(BOOKING_STATUSES),
  notes: z.string().default(""),
  station: z.string().default("Chair 1"),
  depositStatus: z.enum(PAYMENT_STATUSES).default("pending"),
  depositAmountCents: z.number().int().nonnegative().default(0),
  holdExpiresAt: utcDateTimeSchema.nullable().default(null),
  history: z.array(bookingHistorySchema).default([]),
  messages: z.array(messageSchema).default([]),
  version: z.number().int().positive(),
});

export type User = z.infer<typeof userSchema>;
export type Organization = z.infer<typeof organizationSchema>;
export type Branch = z.infer<typeof branchSchema>;
export type Membership = z.infer<typeof membershipSchema>;
export type Role = z.infer<typeof roleSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type Client = z.infer<typeof clientSchema>;
export type Booking = z.infer<typeof bookingSchema>;

export const waitlistEntrySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  branchId: z.string().min(1),
  clientId: z.string().min(1),
  serviceId: z.string().min(1),
  artistId: z.string().nullable().default(null),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(["waiting", "offered", "booked"]).default("waiting"),
  version: z.number().int().positive(),
});

export type WaitlistEntry = z.infer<typeof waitlistEntrySchema>;
