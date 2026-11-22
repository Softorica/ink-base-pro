import { z } from "zod";

import { workspaceMembershipSchema } from "@/schemas/workspace";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailField = z
  .string()
  .trim()
  .min(1, "required")
  .regex(emailPattern, "email");

export const passwordField = z.string().superRefine((value, context) => {
  if (!value) {
    context.addIssue({ code: "custom", message: "required" });
    return;
  }
  if (value.length < 8) {
    context.addIssue({ code: "custom", message: "too_short" });
    return;
  }
  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
    context.addIssue({ code: "custom", message: "needs_mix" });
  }
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "required"),
  rememberDevice: z.boolean(),
});

export const signupSchema = z
  .object({
    name: z.string().trim().min(1, "required"),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, "required"),
    terms: z.boolean().refine((value) => value, "terms"),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "mismatch",
  });

export const forgotSchema = z.object({
  email: emailField,
});

export const resetSchema = z
  .object({
    token: z.string().min(1, "required"),
    password: passwordField,
    confirmPassword: z.string().min(1, "required"),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "mismatch",
  });

export const verifyResendSchema = z.object({
  email: emailField,
});

export const changeEmailSchema = z.object({
  currentEmail: emailField,
  nextEmail: emailField,
});

export const totpSchema = z.object({
  challengeId: z.string().min(1, "required"),
  code: z.string().regex(/^\d{6}$/, "totp"),
});

export const recoverySchema = z.object({
  challengeId: z.string().min(1, "required"),
  code: z.string().trim().min(1, "required"),
});

export const loginResultSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("authenticated"),
    userId: z.string().min(1),
    memberships: z.array(workspaceMembershipSchema),
    rememberDevice: z.boolean(),
  }),
  z.object({ status: z.literal("mfa"), challengeId: z.string().min(1) }),
  z.object({ status: z.literal("unverified"), email: emailField }),
  z.object({
    status: z.literal("needs_organization"),
    email: emailField,
    userId: z.string().min(1),
  }),
]);

export const acceptedSchema = z.object({
  status: z.literal("accepted"),
  email: emailField,
  retryAfterSeconds: z.number().int().nonnegative().optional(),
});

export const tokenStatusSchema = z.object({
  status: z.enum(["missing", "valid", "expired", "used"]),
  email: z.string().optional(),
});

export const AUTH_ERROR_CODES = [
  "required",
  "email",
  "too_short",
  "needs_mix",
  "mismatch",
  "terms",
  "totp",
  "wrong_code",
] as const;

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[number];
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginResult = z.infer<typeof loginResultSchema>;

export function isAuthErrorCode(value: string): value is AuthErrorCode {
  return AUTH_ERROR_CODES.some((code) => code === value);
}
