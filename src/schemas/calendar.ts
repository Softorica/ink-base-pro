import { z } from "zod";

import { BOOKING_STATUSES } from "@/lib/constants/booking";
import { PAYMENT_STATUSES } from "@/lib/constants/payment";
import { hoursSchema } from "@/schemas/branch";
import { utcDateTimeSchema } from "@/schemas/common";
import { bookingHistorySchema } from "@/schemas/entities";

const optionSchema = z.object({ id: z.string().min(1), name: z.string().min(1) });
const civilDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const calendarBookingSchema = z.object({
  id: z.string().min(1),
  clientId: z.string().min(1),
  clientName: z.string().min(1),
  serviceName: z.string().min(1),
  artistId: z.string().min(1),
  artistName: z.string().min(1),
  startsAt: utcDateTimeSchema,
  durationMinutes: z.number().int().positive(),
  status: z.enum(BOOKING_STATUSES),
  station: z.string().default(""),
  holdExpiresAt: utcDateTimeSchema.nullable().default(null),
});

export const waitlistItemSchema = z.object({
  id: z.string().min(1),
  clientId: z.string().min(1),
  clientName: z.string().min(1),
  serviceId: z.string().min(1),
  serviceName: z.string().min(1),
  artistId: z.string().nullable(),
  artistName: z.string().nullable(),
  from: civilDate,
  to: civilDate,
  status: z.enum(["waiting", "offered", "booked"]).default("waiting"),
});

export const calendarSchema = z.object({
  timezone: z.string().min(1),
  suggestedDate: civilDate,
  hours: hoursSchema,
  closures: z.array(z.object({ from: civilDate, to: civilDate, reason: z.string() })).default([]),
  artists: z.array(optionSchema),
  clients: z.array(optionSchema),
  services: z.array(optionSchema.extend({ durationMinutes: z.number().int().positive() })),
  offers: z.array(z.object({ serviceId: z.string(), artistIds: z.array(z.string()) })).default([]),
  bookings: z.array(calendarBookingSchema),
  waitlist: z.array(waitlistItemSchema).default([]),
});

export const bookingDetailSchema = calendarBookingSchema.extend({
  branchName: z.string().min(1),
  timezone: z.string().min(1),
  notes: z.string(),
  depositStatus: z.enum(PAYMENT_STATUSES),
  past: z.boolean(),
  offers: z
    .array(
      z.object({
        id: z.string(),
        clientId: z.string(),
        clientName: z.string(),
        serviceId: z.string(),
        artistId: z.string(),
        date: civilDate,
        time: z.string(),
      }),
    )
    .default([]),
  artists: z.array(optionSchema).default([]),
  history: z.array(bookingHistorySchema.extend({ actorName: z.string().min(1) })),
  projectId: z.string().default(""),
  projectTitle: z.string().default(""),
  consentStatus: z.enum(["", "pending", "signed", "outdated"]).default(""),
  queueStatus: z.enum(["", "expected", "checked_in", "in_session", "completed", "no_show"]).default(""),
});

export const createBookingSchema = z.object({
  clientId: z.string().min(1),
  serviceId: z.string().min(1),
  artistId: z.string().min(1),
  date: civilDate,
  time: z.string().regex(/^\d{2}:\d{2}$/),
  station: z.string().min(1),
  notes: z.string(),
  waitlistId: z.string().default(""),
});

export const rescheduleSchema = z.object({
  date: civilDate,
  time: z.string().regex(/^\d{2}:\d{2}$/),
  reason: z.string().min(1),
  artistId: z.string().min(1).optional(),
});

export const cancelSchema = z.object({
  reason: z.string().min(1),
});

export const waitlistOfferSchema = z.object({
  date: civilDate,
  time: z.string().regex(/^\d{2}:\d{2}$/),
  artistId: z.string().min(1),
});

export const waitlistInputSchema = z.object({
  clientId: z.string().min(1),
  serviceId: z.string().min(1),
  artistId: z.string(),
  from: civilDate,
  to: civilDate,
});

export type CalendarView = z.infer<typeof calendarSchema>;
export type CalendarBooking = z.infer<typeof calendarBookingSchema>;
export type BookingDetail = z.infer<typeof bookingDetailSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type RescheduleInput = z.infer<typeof rescheduleSchema>;
export type WaitlistInput = z.infer<typeof waitlistInputSchema>;
export type SlotOffer = BookingDetail["offers"][number];
