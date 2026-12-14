import { passwordField } from "@/schemas/auth";
import { recordAudit } from "@/mocks/audit-log";
import { failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { findAccount, persistAuth, authState } from "@/mocks/auth/state";
import { membershipSchema, userSchema } from "@/schemas/entities";
import { useSessionStore } from "@/stores/session-store";
import { z } from "zod";

const acceptSchema = z.object({
  name: z.string().trim().min(1, "required"),
  password: passwordField,
  confirmPassword: z.string().min(1, "required"),
}).refine((value) => value.password === value.confirmPassword, { path: ["confirmPassword"], message: "mismatch" });

export function handleInvitation(path: string, method: string, body: unknown) {
  const token = path.split("/").filter(Boolean)[1] ?? "";
  const invite = db.invitations.find((item) => item.token === token);
  if (!invite) {
    return failure("NOT_FOUND", "That invitation was not found.", { token: ["Unknown id"] });
  }
  if (invite.status === "pending" && Date.parse(invite.expiresAt) < Date.now()) {
    invite.status = "expired";
    saveMockRecords();
  }
  if (method === "GET") {
    return { data: { status: invite.status, email: invite.email, role: invite.role, studio: db.organizations.find((item) => item.id === invite.organizationId)?.displayName ?? "" } };
  }
  if (invite.status === "expired") {
    return failure("TOKEN_EXPIRED", "This invitation has expired.", { token: ["expired"] });
  }
  if (invite.status === "revoked") {
    return failure("TOKEN_REVOKED", "This invitation was revoked.", { token: ["revoked"] });
  }
  if (invite.status === "accepted") {
    return failure("TOKEN_USED", "This invitation was already used.", { token: ["used"] });
  }
  const parsed = acceptSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the account details.", { password: [parsed.error.issues[0]?.message ?? "required"] });
  }
  const session = useSessionStore.getState();
  const account = findAccount(invite.email);
  if (account && session.authenticated) {
    const signedIn = authState().accounts.find((item) => item.id === session.userId);
    if (signedIn && signedIn.email.toLowerCase() !== invite.email) {
      return failure("VALIDATION", "This invitation was sent to a different email.", { email: ["mismatch"] });
    }
  }
  if (account && !session.authenticated) {
    return { data: { status: "sign-in", email: invite.email } };
  }
  const userId = account?.id ?? `usr_${crypto.randomUUID().slice(0, 8)}`;
  if (!account) {
    authState().accounts.push({
      id: userId,
      email: invite.email,
      name: parsed.data.name,
      password: parsed.data.password,
      verifiedAt: new Date().toISOString(),
      mfaEnabled: false,
      recoveryCodes: [],
      failedLogins: 0,
      locked: false,
      forbidden: false,
      resendCount: 0,
      resendAvailableAt: 0,
    });
    db.users.push(userSchema.parse({ id: userId, email: invite.email, passwordHash: "redacted", verifiedAt: new Date().toISOString(), mfaStatus: "disabled" }));
    persistAuth();
  }
  if (!db.memberships.some((item) => item.userId === userId && item.organizationId === invite.organizationId && item.status === "active")) {
    db.memberships.push(membershipSchema.parse({
      id: `mem_${crypto.randomUUID().slice(0, 8)}`,
      userId,
      organizationId: invite.organizationId,
      role: invite.role,
      branchScope: invite.branchId,
      status: "active",
      commissionRateBps: 0,
    }));
  }
  invite.status = "accepted";
  recordAudit({ tenantId: invite.organizationId, action: "settings", reason: "Invitation accepted", before: invite.email, after: invite.role });
  saveMockRecords();
  return { data: { status: "joined", email: invite.email, userId } };
}
