import { z } from "zod";

import { changeEmail, consumeVerify, inspectToken, register, resend } from "@/mocks/auth/account";
import { devAccounts, devSignIn } from "@/mocks/auth/dev-access";
import { login, verifyMfa } from "@/mocks/auth/login";
import { membershipsFor } from "@/mocks/auth/session";
import { forgot, resetPassword } from "@/mocks/auth/password";
import { failure, invalid, type MockResult } from "@/mocks/auth/result";
import { authState } from "@/mocks/auth/state";

const tokenSchema = z.object({
  token: z.string().min(1, "required"),
});

export function warmMockAuth() {
  authState();
}

export function handleAuth(path: string, method: string, body: unknown): MockResult {
  warmMockAuth();
  const url = new URL(path, "http://mock.local");
  const token = url.searchParams.get("token") ?? "";
  if (method === "GET" && url.pathname === "/auth/verify-email") {
    return inspectToken(token, "verify");
  }
  if (method === "GET" && url.pathname === "/auth/password/reset") {
    return inspectToken(token, "reset");
  }
  if (method === "GET" && url.pathname === "/auth/memberships") {
    return { data: membershipsFor(url.searchParams.get("userId") ?? "") };
  }
  if (method === "GET" && url.pathname === "/auth/dev/accounts") {
    return devAccounts();
  }
  if (method !== "POST") {
    return failure("NOT_FOUND", "No mock resource matches this path.");
  }
  if (url.pathname === "/auth/login") {
    return login(body);
  }
  if (url.pathname === "/auth/dev/sign-in") {
    return devSignIn(body);
  }
  if (url.pathname === "/auth/register") {
    return register(body);
  }
  if (url.pathname === "/auth/verify-email") {
    const parsed = tokenSchema.safeParse(body);
    return parsed.success ? consumeVerify(parsed.data.token) : invalid(parsed.error);
  }
  if (url.pathname === "/auth/verify-email/resend") {
    return resend(body);
  }
  if (url.pathname === "/auth/verify-email/change") {
    return changeEmail(body);
  }
  if (url.pathname === "/auth/mfa/verify") {
    const recovery = isRecovery(body);
    return verifyMfa(body, recovery);
  }
  if (url.pathname === "/auth/password/forgot") {
    return forgot(body);
  }
  if (url.pathname === "/auth/password/reset") {
    return resetPassword(body);
  }
  return failure("NOT_FOUND", "No mock resource matches this path.");
}

function isRecovery(body: unknown) {
  return Boolean(body && typeof body === "object" && "recovery" in body && body.recovery === true);
}
