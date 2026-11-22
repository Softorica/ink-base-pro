import type { ZodError } from "zod";

import type { ApiErrorBody } from "@/schemas/common";

export type MockResult = { data: unknown } | { error: ApiErrorBody };

export function failure(code: string, message: string, fields: Record<string, string[]> = {}): MockResult {
  return { error: { code, message, fields } };
}

export function invalid(error: ZodError): MockResult {
  const fields: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string") {
      continue;
    }
    fields[key] = [...(fields[key] ?? []), issue.message];
  }
  return failure("VALIDATION", "Check the highlighted fields.", fields);
}
