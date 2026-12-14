import { z } from "zod";

import { hoursSchema } from "@/schemas/branch";
import { roleIdSchema, utcDateTimeSchema } from "@/schemas/common";

export const invitationSchema = z.object({
  id: z.string().min(1),
  token: z.string().min(1),
  organizationId: z.string().min(1),
  email: z.string().min(1),
  role: z.enum(["manager", "receptionist", "artist", "finance"]),
  branchId: z.string().min(1),
  status: z.enum(["pending", "accepted", "revoked", "expired"]),
  expiresAt: utcDateTimeSchema,
  invitedBy: z.string().min(1),
});

export const artistProfileSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  userId: z.string().min(1),
  bio: z.string().default(""),
  specialties: z.string().default(""),
  photoName: z.string().default(""),
  hours: hoursSchema,
});

export const leaveSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  userId: z.string().min(1),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().min(1),
  status: z.enum(["pending", "approved", "rejected"]),
});

export const authSessionSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  label: z.string().min(1),
  createdAt: utcDateTimeSchema,
  revoked: z.boolean().default(false),
});

export const roleGrantSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  role: roleIdSchema,
  permissions: z.array(z.string()),
});

export type Invitation = z.infer<typeof invitationSchema>;
export type ArtistProfile = z.infer<typeof artistProfileSchema>;
export type LeaveRequest = z.infer<typeof leaveSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
export type RoleGrant = z.infer<typeof roleGrantSchema>;
