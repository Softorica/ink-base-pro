import { z } from "zod";

import { can, type Permission } from "@/lib/permissions";
import { denied } from "@/mocks/booking-access";
import { useSessionStore } from "@/stores/session-store";

export function settingsGate(permission: Permission) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !session.organizationId || !can(session.role, permission)) {
    return denied();
  }
  return session;
}

export function zodIssues(error: z.ZodError) {
  const fields: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] = [...(fields[key] ?? []), issue.message];
  }
  return fields;
}
