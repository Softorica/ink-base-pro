import { can } from "@/lib/permissions";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { upsertProfile } from "@/mocks/profile-api";
import { portfolioItemSchema, profileInputSchema } from "@/schemas/onboarding";
import type { ApiErrorBody } from "@/schemas/common";
import { useSessionStore } from "@/stores/session-store";
import { z } from "zod";

const saveSchema = z.object({ portfolio: z.array(portfolioItemSchema) });

function gate(): { organizationId: string } | { error: ApiErrorBody } {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.portfolio")) {
    return denied();
  }
  const membership = db.memberships.find(
    (item) => item.userId === session.userId && item.organizationId === session.organizationId && item.role === session.role,
  );
  if (!membership) {
    return denied();
  }
  return { organizationId: session.organizationId };
}

export function handlePortfolio(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  if (path.split("?")[0] !== "/portfolio") {
    return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
  }
  const opened = gate();
  if ("error" in opened) {
    return opened;
  }
  const stored = db.profiles.find((item) => item.organizationId === opened.organizationId);
  const current = stored ? profileInputSchema.parse(stored) : profileInputSchema.parse({ slug: "studio", bio: "", published: false });
  if (method === "GET") {
    return { data: { profile: current } };
  }
  if (method !== "POST") {
    return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
  }
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the highlighted fields.", { portfolio: ["required"] });
  }
  const next = profileInputSchema.parse({ ...current, portfolio: parsed.data.portfolio });
  upsertProfile(opened.organizationId, next);
  saveMockRecords();
  return { data: { profile: next } };
}
