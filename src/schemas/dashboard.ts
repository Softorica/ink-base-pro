import { z } from "zod";

import { BOOKING_STATUSES } from "@/lib/constants/booking";
import { moneySchema } from "@/schemas/common";

export const dashboardBookingSchema = z.object({
  id: z.string().min(1),
  time: z.string().min(1),
  clientId: z.string().min(1),
  clientName: z.string().min(1),
  serviceName: z.string().min(1),
  artistName: z.string().min(1),
  status: z.enum(BOOKING_STATUSES),
});

const civilDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const dashboardTrendSchema = z.object({
  date: civilDate,
  label: z.string().min(1),
  utilization: z.number().int().nullable(),
  revenueMinor: z.number().int().nonnegative(),
  cancellations: z.number().int().nonnegative(),
});

export const dashboardBranchPointSchema = z.object({
  date: civilDate,
  label: z.string().min(1),
  branches: z.array(z.object({ name: z.string().min(1), bookings: z.number().int().nonnegative() })),
});

export const dashboardSchema = z.object({
  date: civilDate,
  branchId: z.string().min(1),
  branches: z.array(z.object({ id: z.string().min(1), name: z.string().min(1) })),
  closed: z.boolean(),
  nextOpenDate: civilDate.nullable(),
  utilization: z.number().int().nullable(),
  revenue: moneySchema,
  cancellations: z.number().int().nonnegative(),
  trend: z.array(dashboardTrendSchema),
  branchComparison: z.array(dashboardBranchPointSchema).nullable(),
  tasks: z.array(dashboardBookingSchema),
  timeline: z.array(dashboardBookingSchema),
  lightweight: z.boolean().default(false),
  checklist: z.array(z.object({ id: z.string().min(1), done: z.boolean(), href: z.string().min(1) })).nullable(),
});

export type DashboardBooking = z.infer<typeof dashboardBookingSchema>;
export type DashboardView = z.infer<typeof dashboardSchema>;
