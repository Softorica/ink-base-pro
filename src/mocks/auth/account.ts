import { changeEmailSchema, signupSchema, verifyResendSchema } from "@/schemas/auth";
import { RESEND_COOLDOWN_MS, RESEND_LIMIT } from "@/mocks/auth/credentials";
import { failure, invalid, type MockResult } from "@/mocks/auth/result";
import {
  authState,
  findAccount,
  issueToken,
  maskEmail,
  normalizeEmail,
  persistAuth,
  readToken,
} from "@/mocks/auth/state";

export function register(body: unknown): MockResult {
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const email = normalizeEmail(parsed.data.email);
  if (!findAccount(email)) {
    authState().accounts.push({
      id: `usr_${crypto.randomUUID()}`,
      email,
      name: parsed.data.name.trim(),
      password: parsed.data.password,
      verifiedAt: null,
      mfaEnabled: false,
      recoveryCodes: [],
      failedLogins: 0,
      locked: false,
      forbidden: false,
      resendCount: 0,
      resendAvailableAt: Date.now() + RESEND_COOLDOWN_MS,
    });
    issueToken(email, "verify");
    persistAuth();
  }
  return { data: { status: "accepted", email } };
}

export function inspectToken(token: string, purpose: "verify" | "reset"): MockResult {
  if (!token) {
    return { data: { status: "missing" } };
  }
  const record = readToken(token, purpose);
  if (!record) {
    return { data: { status: "missing" } };
  }
  return {
    data: {
      status: record.status,
      email: maskEmail(record.email),
    },
  };
}

export function consumeVerify(token: string): MockResult {
  const record = readToken(token, "verify");
  if (!record || record.status === "expired") {
    return failure("TOKEN_EXPIRED", "This link has expired. Request a new one.");
  }
  if (record.status === "used") {
    return failure("TOKEN_USED", "This link was already used.");
  }
  const account = findAccount(record.email);
  if (!account) {
    return failure("TOKEN_EXPIRED", "This link has expired. Request a new one.");
  }
  record.status = "used";
  account.verifiedAt = new Date().toISOString();
  persistAuth();
  return { data: { status: "verified", email: maskEmail(account.email) } };
}

export function resend(body: unknown): MockResult {
  const parsed = verifyResendSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  return sendAnother(normalizeEmail(parsed.data.email), "verify");
}

export function changeEmail(body: unknown): MockResult {
  const parsed = changeEmailSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const current = findAccount(parsed.data.currentEmail);
  const next = normalizeEmail(parsed.data.nextEmail);
  if (current && !current.verifiedAt && !findAccount(next)) {
    current.email = next;
    persistAuth();
    return sendAnother(next, "verify");
  }
  return { data: { status: "accepted", email: next } };
}

function sendAnother(email: string, purpose: "verify" | "reset"): MockResult {
  const account = findAccount(email);
  const now = Date.now();
  if (account && account.resendAvailableAt > now) {
    const seconds = Math.ceil((account.resendAvailableAt - now) / 1000);
    return failure("RESEND_COOLDOWN", "Wait before requesting another message.", {
      retryAfter: [String(seconds)],
    });
  }
  if (account && account.resendCount >= RESEND_LIMIT) {
    return failure("RESEND_LIMIT", "Too many messages were requested.");
  }
  if (account && (purpose === "reset" || !account.verifiedAt)) {
    account.resendCount += 1;
    account.resendAvailableAt = now + RESEND_COOLDOWN_MS;
    issueToken(email, purpose);
    persistAuth();
  }
  return { data: { status: "accepted", email, retryAfterSeconds: 60 } };
}

export function requestReset(email: string): MockResult {
  return sendAnother(normalizeEmail(email), "reset");
}
