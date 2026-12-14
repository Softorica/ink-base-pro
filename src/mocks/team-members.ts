import { recordAudit } from "@/mocks/audit-log";
import { failure, personName } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { defaultHours } from "@/schemas/branch";
import { artistProfileSchema, leaveSchema, roleGrantSchema } from "@/schemas/team";
import { currentGrants, installGrants, isStudioRole, lockOwner } from "@/lib/role-overrides";
import { PERMISSIONS, type Permission } from "@/lib/permissions";

function owners(organizationId: string) {
  return db.memberships.filter((item) => item.organizationId === organizationId && item.role === "owner" && item.status === "active").length;
}

export function saveRole(organizationId: string, record: Record<string, unknown>) {
  const role = String(record.role ?? "");
  if (!isStudioRole(role)) {
    return failure("VALIDATION", "Choose a role.", { role: ["required"] });
  }
  const picked = Array.isArray(record.permissions) ? record.permissions.filter((item): item is Permission => (PERMISSIONS as readonly string[]).includes(String(item))) : [];
  const permissions = role === "owner" ? lockOwner(picked) : picked;
  const id = `grant_${organizationId}_${role}`;
  const before = currentGrants(organizationId, role).join(",");
  const next = roleGrantSchema.parse({ id, organizationId, role, permissions });
  const index = db.roleGrants.findIndex((item) => item.id === id);
  if (index >= 0) {
    db.roleGrants[index] = next;
  } else {
    db.roleGrants.push(next);
  }
  installGrants(db.roleGrants);
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Role grants saved", before, after: permissions.join(",") });
  saveMockRecords();
  return { data: { role, permissions } };
}

export function saveMember(organizationId: string, id: string, record: Record<string, unknown>) {
  const member = db.memberships.find((item) => item.id === id && item.organizationId === organizationId);
  const role = String(record.role ?? "");
  if (!member || !isStudioRole(role)) {
    return failure("NOT_FOUND", "That member was not found.", { id: ["Unknown id"] });
  }
  if (member.role === "owner" && role !== "owner" && owners(organizationId) <= 1) {
    return failure("VALIDATION", "Keep at least one owner.", { role: ["last"] });
  }
  const before = member.role;
  member.role = role;
  member.branchScope = typeof record.branchId === "string" && record.branchId ? record.branchId : null;
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Member updated", before, after: member.role });
  saveMockRecords();
  return { data: { id } };
}

export function removeMember(organizationId: string, id: string, reassignTo: string) {
  const member = db.memberships.find((item) => item.id === id && item.organizationId === organizationId && item.status === "active");
  if (!member) {
    return failure("NOT_FOUND", "That member was not found.", { id: ["Unknown id"] });
  }
  if (member.role === "owner" && owners(organizationId) <= 1) {
    return failure("VALIDATION", "Keep at least one owner.", { role: ["last"] });
  }
  const future = db.bookings.some((item) => item.artistId === member.userId && item.organizationId === organizationId && Date.parse(item.startsAt) > Date.now() && item.status !== "cancelled");
  const projects = db.projects.some((item) => item.artistId === member.userId && item.organizationId === organizationId);
  if ((future || projects) && !db.memberships.some((item) => item.userId === reassignTo && item.organizationId === organizationId && item.status === "active")) {
    return failure("VALIDATION", "Reassign future bookings and projects first.", { reassignTo: ["required"] });
  }
  for (const booking of db.bookings) {
    if (booking.artistId === member.userId && booking.organizationId === organizationId && reassignTo) {
      booking.artistId = reassignTo;
    }
  }
  for (const project of db.projects) {
    if (project.artistId === member.userId && project.organizationId === organizationId && reassignTo) {
      project.artistId = reassignTo;
    }
  }
  member.status = "removed";
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Member removed", before: personName(member.userId), after: "removed" });
  saveMockRecords();
  return { data: { id } };
}

export function profileView(organizationId: string, userId: string) {
  const member = db.memberships.find((item) => item.userId === userId && item.organizationId === organizationId && item.status === "active");
  if (!member) {
    return failure("NOT_FOUND", "That member was not found.", { id: ["Unknown id"] });
  }
  const profile = db.artistProfiles.find((item) => item.userId === userId && item.organizationId === organizationId);
  return { data: {
    userId,
    name: personName(userId),
    role: member.role,
    commissionRateBps: member.commissionRateBps,
    bio: profile?.bio ?? "",
    specialties: profile?.specialties ?? "",
    photoName: profile?.photoName ?? "",
    hours: profile?.hours ?? defaultHours(),
    leaves: db.leaves.filter((item) => item.userId === userId && item.organizationId === organizationId),
    artists: db.memberships.filter((item) => item.organizationId === organizationId && item.status === "active" && item.userId !== userId && (item.role === "artist" || item.role === "owner")).map((item) => ({ id: item.userId, name: personName(item.userId) })),
  } };
}

export function saveProfile(organizationId: string, userId: string, record: Record<string, unknown>) {
  const member = db.memberships.find((item) => item.userId === userId && item.organizationId === organizationId);
  const hours = record.hours && typeof record.hours === "object" ? record.hours : defaultHours();
  const profile = artistProfileSchema.parse({
    id: `apr_${organizationId}_${userId}`,
    organizationId,
    userId,
    bio: String(record.bio ?? ""),
    specialties: String(record.specialties ?? ""),
    photoName: String(record.photoName ?? ""),
    hours,
  });
  const index = db.artistProfiles.findIndex((item) => item.id === profile.id);
  if (index >= 0) {
    db.artistProfiles[index] = profile;
  } else {
    db.artistProfiles.push(profile);
  }
  if (member && typeof record.commissionRateBps === "number") {
    member.commissionRateBps = record.commissionRateBps;
  }
  const span = profile.hours.mon;
  for (const cell of db.eligibility) {
    if (cell.organizationId === organizationId && cell.userId === userId && cell.eligible) {
      cell.open = span.open;
      cell.close = span.close;
    }
  }
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Artist profile saved", before: personName(userId), after: profile.specialties });
  saveMockRecords();
  return { data: { userId } };
}

export function addLeave(organizationId: string, userId: string, record: Record<string, unknown>) {
  const parsed = leaveSchema.safeParse({ id: `lv_${crypto.randomUUID().slice(0, 8)}`, organizationId, userId, from: record.from, to: record.to, reason: record.reason, status: "pending" });
  if (!parsed.success || parsed.data.to < parsed.data.from) {
    return failure("VALIDATION", "Enter a leave range and a reason.", { from: ["required"] });
  }
  db.leaves.push(parsed.data);
  saveMockRecords();
  return { data: parsed.data };
}

export function decideLeave(organizationId: string, id: string, status: string) {
  const leave = db.leaves.find((item) => item.id === id && item.organizationId === organizationId);
  if (!leave || (status !== "approved" && status !== "rejected")) {
    return failure("VALIDATION", "Choose approve or reject.", { status: ["required"] });
  }
  leave.status = status;
  recordAudit({ tenantId: organizationId, action: "settings", reason: status === "approved" ? "Leave approved" : "Leave rejected", before: leave.userId, after: `${leave.from} ${leave.reason}` });
  saveMockRecords();
  return { data: leave };
}
