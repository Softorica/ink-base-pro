import { forgotSchema, resetSchema } from "@/schemas/auth";
import { invalid, failure, type MockResult } from "@/mocks/auth/result";
import { findAccount, persistAuth, readToken } from "@/mocks/auth/state";
import { requestReset } from "@/mocks/auth/account";

export function forgot(body: unknown): MockResult {
  const parsed = forgotSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  requestReset(parsed.data.email);
  return { data: { status: "accepted", email: parsed.data.email.trim().toLowerCase() } };
}

export function resetPassword(body: unknown): MockResult {
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const record = readToken(parsed.data.token, "reset");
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
  account.password = parsed.data.password;
  account.failedLogins = 0;
  account.locked = false;
  persistAuth();
  return { data: { status: "reset", email: account.email } };
}
