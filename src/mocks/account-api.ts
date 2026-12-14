import { passwordField } from "@/schemas/auth";
import { MOCK_TOTP } from "@/mocks/auth/credentials";
import { findAccountById, persistAuth } from "@/mocks/auth/state";
import { recordAudit } from "@/mocks/audit-log";
import { failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { authSessionSchema } from "@/schemas/team";
import { useSessionStore } from "@/stores/session-store";

const SECRET = "INKBASE DEV SECRET";
const pending = new Map<string, string>();

function opened() {
  const session = useSessionStore.getState();
  if (!session.authenticated || !session.userId) {
    return failure("FORBIDDEN", "You do not have access.", {});
  }
  return session;
}

export function handleAccount(path: string, method: string, body: unknown) {
  const session = opened();
  if ("error" in session) {
    return session;
  }
  const record = typeof body === "object" && body ? body as Record<string, unknown> : {};
  const parts = path.split("/").filter(Boolean);
  if (method === "GET") {
    return { data: view(session.userId) };
  }
  if (parts[1] === "password" && method === "POST") {
    return changePassword(session.userId, session.organizationId, record);
  }
  if (parts[1] === "mfa" && parts[2] === "enroll") {
    pending.set(session.userId, SECRET);
    return { data: { secret: SECRET } };
  }
  if (parts[1] === "mfa" && parts[2] === "confirm") {
    return confirmMfa(session.userId, session.organizationId, String(record.code ?? ""));
  }
  if (parts[1] === "mfa" && parts[2] === "disable") {
    return disableMfa(session.userId, session.organizationId, String(record.password ?? ""));
  }
  if (parts[1] === "sessions" && parts[2] === "others") {
    return signOutOthers(session.userId, String(record.sessionId ?? ""));
  }
  if (parts[1] === "sessions") {
    return registerSession(session.userId, String(record.sessionId ?? ""), String(record.label ?? "This browser"));
  }
  return failure("NOT_FOUND", "That record was not found.", { id: ["Unknown id"] });
}

function view(userId: string) {
  const account = findAccountById(userId);
  return {
    mfaEnabled: account?.mfaEnabled ?? false,
    secret: pending.get(userId) ?? "",
    sessions: db.authSessions.filter((item) => item.userId === userId).map((item) => ({ id: item.id, label: item.label, revoked: item.revoked })),
  };
}

function changePassword(userId: string, organizationId: string, record: Record<string, unknown>) {
  const account = findAccountById(userId);
  const next = passwordField.safeParse(record.next);
  if (!account || account.password !== record.current) {
    return failure("VALIDATION", "The current password is wrong.", { current: ["required"] });
  }
  if (!next.success || record.next !== record.confirm) {
    return failure("VALIDATION", "Use at least 8 characters with a letter and a number.", { next: ["needs_mix"] });
  }
  account.password = next.data;
  persistAuth();
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Password changed", before: userId, after: "updated" });
  saveMockRecords();
  return { data: { status: "updated" } };
}

function confirmMfa(userId: string, organizationId: string, code: string) {
  const account = findAccountById(userId);
  if (!account || pending.get(userId) !== SECRET || code !== MOCK_TOTP) {
    return failure("WRONG_CODE", "That code is not valid.", { code: ["wrong_code"] });
  }
  const codes = ["RECOVER-A1", "RECOVER-B2", "RECOVER-C3"];
  account.mfaEnabled = true;
  account.recoveryCodes = codes;
  const user = db.users.find((item) => item.id === userId);
  if (user) {
    user.mfaStatus = "enabled";
  }
  pending.delete(userId);
  persistAuth();
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Two-factor enabled", before: "disabled", after: "enabled" });
  saveMockRecords();
  return { data: { recoveryCodes: codes } };
}

function disableMfa(userId: string, organizationId: string, password: string) {
  const account = findAccountById(userId);
  if (!account || account.password !== password) {
    return failure("VALIDATION", "The current password is wrong.", { password: ["required"] });
  }
  account.mfaEnabled = false;
  account.recoveryCodes = [];
  const user = db.users.find((item) => item.id === userId);
  if (user) {
    user.mfaStatus = "disabled";
  }
  persistAuth();
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Two-factor disabled", before: "enabled", after: "disabled" });
  saveMockRecords();
  return { data: { mfaEnabled: false } };
}

function registerSession(userId: string, sessionId: string, label: string) {
  const id = sessionId || `auth_${crypto.randomUUID().slice(0, 8)}`;
  if (!db.authSessions.some((item) => item.id === id)) {
    db.authSessions.push(authSessionSchema.parse({ id, userId, label, createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"), revoked: false }));
    saveMockRecords();
  }
  return { data: { ...view(userId), sessionId: id } };
}

function signOutOthers(userId: string, sessionId: string) {
  for (const item of db.authSessions) {
    if (item.userId === userId && item.id !== sessionId) {
      item.revoked = true;
    }
  }
  saveMockRecords();
  return { data: view(userId) };
}
