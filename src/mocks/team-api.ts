import { recordAudit } from "@/mocks/audit-log";
import { failure, personName } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { settingsGate } from "@/mocks/settings-gate";
import { emailField } from "@/schemas/auth";
import { invitationSchema } from "@/schemas/team";
import { currentGrants, OWNER_LOCKED } from "@/lib/role-overrides";
import { baseGrants } from "@/lib/permissions";
import { addLeave, decideLeave, profileView, removeMember, saveMember, saveProfile, saveRole } from "@/mocks/team-members";
import { useMockOutboxStore } from "@/stores/mock-outbox-store";

const ROLES = ["owner", "manager", "receptionist", "artist", "finance"] as const;

function opened() {
  return settingsGate("studio.identity");
}

function seatLimit(organizationId: string) {
  const org = db.organizations.find((item) => item.id === organizationId);
  const subscription = db.subscriptions.find((item) => item.organizationId === organizationId);
  const plan = db.plans.find((item) => item.id === subscription?.planId);
  return org?.seatQuota || plan?.seats || 1;
}

function seatsUsed(organizationId: string) {
  const staff = db.memberships.filter((item) => item.organizationId === organizationId && item.status === "active" && item.role !== "client" && item.role !== "platform_admin").length;
  const pending = db.invitations.filter((item) => item.organizationId === organizationId && item.status === "pending").length;
  return staff + pending;
}

export function handleTeam(path: string, method: string, body: unknown) {
  const session = opened();
  if ("error" in session) {
    return session;
  }
  const parts = path.split("/").filter(Boolean);
  const record = typeof body === "object" && body ? body as Record<string, unknown> : {};
  if (method === "GET" && parts.length === 1) {
    return { data: present(session.organizationId) };
  }
  if (method === "GET" && parts[1] === "roles") {
    return { data: { roles: ROLES.map((role) => ({ role, catalog: [...baseGrants(role)], permissions: currentGrants(session.organizationId, role), locked: role === "owner" ? [...OWNER_LOCKED] : [] })) } };
  }
  if (method === "POST" && parts[1] === "roles") {
    return saveRole(session.organizationId, record);
  }
  if (method === "POST" && parts[1] === "invitations" && !parts[2]) {
    return invite(session.organizationId, session.userId, record);
  }
  if (method === "POST" && parts[1] === "invitations") {
    return parts[3] === "revoke" ? revoke(session.organizationId, parts[2] ?? "") : resend(session.organizationId, parts[2] ?? "");
  }
  if (method === "POST" && parts[1] === "members" && parts[3] === "leave") {
    return addLeave(session.organizationId, parts[2] ?? "", record);
  }
  if (method === "POST" && parts[1] === "leaves") {
    return decideLeave(session.organizationId, parts[2] ?? "", String(record.status ?? ""));
  }
  if (method === "GET" && parts[1] === "members") {
    return profileView(session.organizationId, parts[2] ?? "");
  }
  if (method === "POST" && parts[1] === "members" && !parts[3]) {
    if (record.intent === "remove") {
      return removeMember(session.organizationId, parts[2] ?? "", String(record.reassignTo ?? ""));
    }
    if (record.intent === "profile") {
      return saveProfile(session.organizationId, parts[2] ?? "", record);
    }
    return saveMember(session.organizationId, parts[2] ?? "", record);
  }
  return failure("NOT_FOUND", "That record was not found.", { id: ["Unknown id"] });
}

function present(organizationId: string) {
  return {
    limit: seatLimit(organizationId),
    used: seatsUsed(organizationId),
    branches: db.branches.filter((item) => item.organizationId === organizationId && item.status !== "disabled").map((item) => ({ id: item.id, name: item.name })),
    members: db.memberships.filter((item) => item.organizationId === organizationId && item.role !== "client").map((item) => ({
      id: item.id,
      userId: item.userId,
      name: personName(item.userId),
      email: db.users.find((user) => user.id === item.userId)?.email ?? "",
      role: item.role,
      branchName: db.branches.find((branch) => branch.id === item.branchScope)?.name ?? "All branches",
      status: item.status,
    })),
    invitations: db.invitations.filter((item) => item.organizationId === organizationId).map((item) => ({
      id: item.id,
      email: item.email,
      role: item.role,
      status: item.status,
      branchName: db.branches.find((branch) => branch.id === item.branchId)?.name ?? "",
    })),
  };
}

export function issueInvitation(organizationId: string, actorId: string, email: string, role: "manager" | "receptionist" | "artist" | "finance", branchId: string, expiresAt: string) {
  if (seatsUsed(organizationId) >= seatLimit(organizationId)) {
    return failure("VALIDATION", "This plan has no room for another seat.", { quota: ["seats"] });
  }
  const existing = db.memberships.find((item) => item.organizationId === organizationId && item.status === "active" && db.users.find((user) => user.id === item.userId)?.email.toLowerCase() === email);
  if (existing) {
    return failure("VALIDATION", "That person is already on the team.", { email: ["unique"] });
  }
  const pending = db.invitations.find((item) => item.organizationId === organizationId && item.email === email && item.status === "pending");
  const token = pending?.token ?? `inv_${crypto.randomUUID().slice(0, 8)}`;
  const next = invitationSchema.parse({ id: pending?.id ?? token, token, organizationId, email, role, branchId, status: "pending", expiresAt, invitedBy: actorId });
  if (pending) {
    Object.assign(pending, next);
  } else {
    db.invitations.push(next);
  }
  useMockOutboxStore.getState().add({ to: email, kind: "invite", state: "valid", href: `/invite/${token}` });
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Invitation sent", before: "", after: email });
  saveMockRecords();
  return { data: { id: next.id, token } };
}

function invite(organizationId: string, actorId: string, record: Record<string, unknown>) {
  const email = emailField.safeParse(record.email);
  const role = String(record.role ?? "");
  if (!email.success || (role !== "manager" && role !== "receptionist" && role !== "artist" && role !== "finance")) {
    return failure("VALIDATION", "Check the invitation.", { email: ["email"] });
  }
  const branch = db.branches.find((item) => item.id === record.branchId && item.organizationId === organizationId && item.status !== "disabled");
  if (!branch) {
    return failure("VALIDATION", "Choose a branch.", { branchId: ["required"] });
  }
  const expiresAt = typeof record.expiresAt === "string" && record.expiresAt ? `${record.expiresAt}T23:59:59Z` : new Date(Date.now() + 7 * 86400000).toISOString().replace(/\.\d{3}Z$/, "Z");
  return issueInvitation(organizationId, actorId, email.data.toLowerCase(), role, branch.id, expiresAt);
}

function resend(organizationId: string, id: string) {
  const invite = db.invitations.find((item) => item.id === id && item.organizationId === organizationId && item.status === "pending");
  if (!invite) {
    return failure("NOT_FOUND", "That invitation was not found.", { id: ["Unknown id"] });
  }
  invite.expiresAt = new Date(Date.now() + 7 * 86400000).toISOString().replace(/\.\d{3}Z$/, "Z");
  useMockOutboxStore.getState().add({ to: invite.email, kind: "invite", state: "valid", href: `/invite/${invite.token}` });
  saveMockRecords();
  return { data: { id } };
}

function revoke(organizationId: string, id: string) {
  const invite = db.invitations.find((item) => item.id === id && item.organizationId === organizationId && item.status === "pending");
  if (!invite) {
    return failure("NOT_FOUND", "That invitation was not found.", { id: ["Unknown id"] });
  }
  invite.status = "revoked";
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Invitation revoked", before: invite.email, after: "revoked" });
  saveMockRecords();
  return { data: { id } };
}
