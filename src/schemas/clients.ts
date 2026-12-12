import { z } from "zod";

import { BOOKING_STATUSES } from "@/lib/constants/booking";

export const CLIENT_PAGE_SIZE = 10;

export const clientSegmentSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
  tag: z.string().default(""),
  search: z.string().default(""),
});

export type ClientSegment = z.infer<typeof clientSegmentSchema>;

export const clientInputSchema = z.object({
  displayName: z.string(),
  email: z.string(),
  phone: z.string(),
  preferences: z.string().default(""),
  notes: z.string().default(""),
  tags: z.string().default(""),
  photos: z.boolean().default(false),
  photoConsent: z.boolean().default(false),
  outreach: z.boolean().default(false),
  outreachConsent: z.boolean().default(false),
});

export type ClientInput = z.infer<typeof clientInputSchema>;

export function clientFieldErrors(input: ClientInput) {
  const fields: Record<string, string[]> = {};
  const name = input.displayName.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  if (!name) {
    fields.displayName = ["nameRequired"];
  }
  if (!email) {
    fields.email = ["emailRequired"];
  } else if (!z.email().safeParse(email).success) {
    fields.email = ["emailInvalid"];
  }
  if (!phone) {
    fields.phone = ["phoneRequired"];
  }
  if (input.photos && !input.photoConsent) {
    fields.photoConsent = ["photoNeedsConsent"];
  }
  if (input.outreach && !input.outreachConsent) {
    fields.outreachConsent = ["outreachNeedsConsent"];
  }
  return fields;
}

export function splitTags(value: string) {
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

export const clientListItemSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  email: z.string(),
  phone: z.string(),
  tags: z.array(z.string()),
  outreach: z.boolean(),
  archived: z.boolean(),
});

export const clientListSchema = z.object({
  clients: z.array(clientListItemSchema),
  page: z.number().int(),
  pageCount: z.number().int(),
  tags: z.array(z.string()),
  segments: z.array(clientSegmentSchema),
});

export const clientProfileSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  email: z.string(),
  phone: z.string(),
  preferences: z.string(),
  notes: z.string(),
  tags: z.array(z.string()),
  photos: z.boolean(),
  photoConsent: z.boolean(),
  outreach: z.boolean(),
  outreachConsent: z.boolean(),
  offered: z.boolean(),
  archived: z.boolean(),
  canExport: z.boolean(),
  bookings: z.array(
    z.object({
      id: z.string(),
      serviceName: z.string(),
      status: z.enum(BOOKING_STATUSES),
      startsAt: z.string(),
    }),
  ),
  messages: z.array(z.object({ id: z.string(), body: z.string(), at: z.string() })).default([]),
});

export type ClientList = z.infer<typeof clientListSchema>;
export type ClientProfile = z.infer<typeof clientProfileSchema>;
