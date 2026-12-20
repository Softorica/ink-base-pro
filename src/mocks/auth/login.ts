import { loginSchema, totpSchema, recoverySchema } from "@/schemas/auth";
import { LOGIN_LIMIT, MFA_LIMIT, MOCK_TOTP } from "@/mocks/auth/credentials";
import { failure, invalid, type MockResult } from "@/mocks/auth/result";
import { membershipsFor } from "@/mocks/auth/session";
import {
  findAccount,
  findAccountById,
  openChallenge,
  persistAuth,
  readChallenge,
  saveChallenge,
} from "@/mocks/auth/state";

const generic = failure("INVALID_CREDENTIALS", "Email or password is incorrect.");

export function login(body: unknown): MockResult {
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const account = findAccount(parsed.data.email);
  const password = parsed.data.password.trim();
  if (!account || account.password !== password) {
    if (account && !account.locked && !account.forbidden) {
      account.failedLogins += 1;
      if (account.failedLogins >= LOGIN_LIMIT) {
        account.locked = true;
      }
      persistAuth();
    }
    return generic;
  }
  if (account.locked) {
    return failure("ACCOUNT_LOCKED", "This account is locked.");
  }
  if (account.forbidden) {
    return failure("FORBIDDEN", "You do not have access.");
  }
  account.failedLogins = 0;
  persistAuth();
  if (!account.verifiedAt) {
    return { data: { status: "unverified", email: account.email } };
  }
  if (account.mfaEnabled) {
    return { data: { status: "mfa", challengeId: openChallenge(account.id, parsed.data.rememberDevice) } };
  }
  return startSession(account, parsed.data.rememberDevice);
}

export function startSession(account: NonNullable<ReturnType<typeof findAccount>>, rememberDevice: boolean): MockResult {
  if (account.locked) {
    return failure("ACCOUNT_LOCKED", "This account is locked.");
  }
  if (account.forbidden) {
    return failure("FORBIDDEN", "You do not have access.");
  }
  if (!account.verifiedAt) {
    return { data: { status: "unverified", email: account.email } };
  }
  const memberships = membershipsFor(account.id);
  if (memberships.length === 0) {
    return { data: { status: "needs_organization", email: account.email, userId: account.id } };
  }
  return { data: { status: "authenticated", userId: account.id, memberships, rememberDevice } };
}

export function verifyMfa(body: unknown, recovery: boolean): MockResult {
  const parsed = (recovery ? recoverySchema : totpSchema).safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const challenge = readChallenge(parsed.data.challengeId);
  if (!challenge) {
    return failure("CHALLENGE_EXPIRED", "Sign in again to get a new code.");
  }
  if (challenge.expired) {
    return failure("CLOCK_SKEW", "This code timed out. Sign in again.");
  }
  const attempts = challenge.attempts + 1;
  saveChallenge(parsed.data.challengeId, attempts);
  if (attempts >= MFA_LIMIT) {
    return failure("THROTTLED", "Too many attempts. Sign in again.");
  }
  const account = findAccountById(challenge.userId);
  if (!account || !acceptCode(account, parsed.data.code, recovery)) {
    return failure("WRONG_CODE", "That code is not valid.", { code: ["wrong_code"] });
  }
  return startSession(account, challenge.rememberDevice);
}

function acceptCode(account: NonNullable<ReturnType<typeof findAccountById>>, code: string, recovery: boolean) {
  if (!account) {
    return false;
  }
  if (!recovery) {
    return code === MOCK_TOTP;
  }
  const index = account.recoveryCodes.findIndex((item) => item.toLowerCase() === code.trim().toLowerCase());
  if (index < 0) {
    return false;
  }
  account.recoveryCodes.splice(index, 1);
  persistAuth();
  return true;
}
