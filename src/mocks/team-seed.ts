import { defaultHours } from "@/schemas/branch";
import { artistProfileSchema, authSessionSchema, invitationSchema, type ArtistProfile, type AuthSession, type Invitation } from "@/schemas/team";

export const invitations: Invitation[] = [
  invitationSchema.parse({
    id: "inv_hb_lane",
    token: "inv_hb_lane",
    organizationId: "org_harbor",
    email: "lane.artist@example.com",
    role: "artist",
    branchId: "br_capitol",
    status: "pending",
    expiresAt: "2027-01-15T18:00:00Z",
    invitedBy: "usr_jordan",
  }),
  invitationSchema.parse({
    id: "inv_hb_desk",
    token: "inv_hb_desk",
    organizationId: "org_harbor",
    email: "desk.guest@example.com",
    role: "receptionist",
    branchId: "br_ballard",
    status: "pending",
    expiresAt: "2027-01-20T18:00:00Z",
    invitedBy: "usr_jordan",
  }),
  invitationSchema.parse({
    id: "inv_hb_old",
    token: "inv_hb_old",
    organizationId: "org_harbor",
    email: "old.guest@example.com",
    role: "artist",
    branchId: "br_capitol",
    status: "expired",
    expiresAt: "2026-01-01T18:00:00Z",
    invitedBy: "usr_jordan",
  }),
];

export const artistProfiles: ArtistProfile[] = [
  artistProfileSchema.parse({
    id: "apr_avery",
    organizationId: "org_harbor",
    userId: "usr_avery",
    bio: "Blackwork and fine line at Ballard.",
    specialties: "Blackwork, fine line",
    photoName: "avery.jpg",
    hours: defaultHours(),
  }),
];

export const authSessions: AuthSession[] = [
  authSessionSchema.parse({
    id: "auth_maya_office",
    userId: "usr_maya",
    label: "Office desktop",
    createdAt: "2026-12-01T15:00:00Z",
    revoked: false,
  }),
];
