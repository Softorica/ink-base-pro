import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import {
  acceptedSchema,
  loginResultSchema,
  tokenStatusSchema,
  type LoginInput,
  type SignupInput,
} from "@/schemas/auth";
import { devAccountSchema, workspaceMembershipSchema } from "@/schemas/workspace";

export function postLogin(body: LoginInput) {
  return apiRequest<unknown>("/auth/login", { method: "POST", body }).then((result) =>
    loginResultSchema.parse(result.data),
  );
}

export function postSignup(body: SignupInput) {
  return apiRequest<unknown>("/auth/register", { method: "POST", body }).then((result) =>
    acceptedSchema.parse(result.data),
  );
}

export function postForgot(email: string) {
  return apiRequest<unknown>("/auth/password/forgot", { method: "POST", body: { email } }).then((result) =>
    acceptedSchema.parse(result.data),
  );
}

export function postReset(body: { token: string; password: string; confirmPassword: string }) {
  return apiRequest<unknown>("/auth/password/reset", { method: "POST", body });
}

export function fetchTokenStatus(path: string) {
  return apiRequest<unknown>(path).then((result) => tokenStatusSchema.parse(result.data));
}

export function postVerify(token: string) {
  return apiRequest<unknown>("/auth/verify-email", { method: "POST", body: { token } });
}

export function postResend(email: string) {
  return apiRequest<unknown>("/auth/verify-email/resend", { method: "POST", body: { email } }).then((result) =>
    acceptedSchema.parse(result.data),
  );
}

export function postChangeEmail(currentEmail: string, nextEmail: string) {
  return apiRequest<unknown>("/auth/verify-email/change", {
    method: "POST",
    body: { currentEmail, nextEmail },
  }).then((result) => acceptedSchema.parse(result.data));
}

export function postMfa(body: { challengeId: string; code: string; recovery: boolean }) {
  return apiRequest<unknown>("/auth/mfa/verify", { method: "POST", body }).then((result) =>
    loginResultSchema.parse(result.data),
  );
}

export function fetchMemberships(userId: string) {
  return apiRequest<unknown>(`/auth/memberships?userId=${encodeURIComponent(userId)}`).then((result) =>
    z.array(workspaceMembershipSchema).parse(result.data),
  );
}

export function fetchDevAccounts() {
  return apiRequest<unknown>("/auth/dev/accounts").then((result) => z.array(devAccountSchema).parse(result.data));
}

export function postDevSignIn(email: string) {
  return apiRequest<unknown>("/auth/dev/sign-in", { method: "POST", body: { email } }).then((result) =>
    loginResultSchema.parse(result.data),
  );
}
