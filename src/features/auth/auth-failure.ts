import { ApiError } from "@/lib/api/client";

export type AuthFailure =
  | { kind: "denied" }
  | { kind: "banner"; code: string; retryAfter?: number }
  | { kind: "retry"; message: string }
  | { kind: "fields"; fields: Record<string, string[]> };

export function readAuthFailure(error: unknown): AuthFailure {
  if (!(error instanceof ApiError)) {
    return { kind: "retry", message: "" };
  }
  if (error.code === "FORBIDDEN") {
    return { kind: "denied" };
  }
  if (error.code === "VALIDATION" || error.code === "WRONG_CODE") {
    return { kind: "fields", fields: error.fields };
  }
  if (error.code === "MOCK_ERROR") {
    return { kind: "retry", message: error.message };
  }
  const retryAfter = Number(error.fields.retryAfter?.[0]);
  return {
    kind: "banner",
    code: error.code,
    retryAfter: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
  };
}
