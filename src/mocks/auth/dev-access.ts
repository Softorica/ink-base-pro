import { z } from "zod";

import { emailField } from "@/schemas/auth";
import { failure, invalid, type MockResult } from "@/mocks/auth/result";
import { startSession } from "@/mocks/auth/login";
import { findAccount, authState } from "@/mocks/auth/state";

const emailSchema = z.object({ email: emailField });

export function devAccounts(): MockResult {
  if (process.env.NODE_ENV !== "development") {
    return failure("FORBIDDEN", "You do not have access.");
  }
  return {
    data: authState().accounts.map((account) => ({
      email: account.email,
      userId: account.id,
      state: accountState(account),
    })),
  };
}

export function devSignIn(body: unknown): MockResult {
  if (process.env.NODE_ENV !== "development") {
    return failure("FORBIDDEN", "You do not have access.");
  }
  const parsed = emailSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const account = findAccount(parsed.data.email);
  if (!account) {
    return failure("NOT_FOUND", "That account is not in the mock data.");
  }
  return startSession(account, false);
}

function accountState(account: { forbidden: boolean; locked: boolean; verifiedAt: string | null; mfaEnabled: boolean }) {
  if (account.forbidden) {
    return "blocked";
  }
  if (account.locked) {
    return "locked";
  }
  if (!account.verifiedAt) {
    return "unverified";
  }
  if (account.mfaEnabled) {
    return "mfa";
  }
  return "ready";
}
