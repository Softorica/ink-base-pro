import { artistsFor, denied, failure, personName } from "@/mocks/booking-access";
import { publicPreview } from "@/mocks/profile-preview";
import { db, saveMockRecords } from "@/mocks/db";
import { readDraft, takenSlugs, writeDraft } from "@/mocks/onboarding/draft-store";
import type { ApiErrorBody } from "@/schemas/common";
import { eligibilityCellSchema, eligibilitySaveSchema } from "@/schemas/eligibility";
import { profileInputSchema, type ProfileInput } from "@/schemas/onboarding";
import { studioProfileSchema, toProfileInput } from "@/schemas/studio-profile";
import { useSessionStore } from "@/stores/session-store";
import { can } from "@/lib/permissions";

function gate(): { organizationId: string; userId: string } | { error: ApiErrorBody } {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.services")) {
    return denied();
  }
  const membership = db.memberships.find(
    (item) => item.userId === session.userId && item.organizationId === session.organizationId && item.role === session.role,
  );
  if (!membership) {
    return denied();
  }
  return { organizationId: session.organizationId, userId: session.userId };
}

export function slugTaken(slug: string, userId: string, organizationId: string | null) {
  const stored = db.profiles.some((item) => item.slug === slug && item.organizationId !== organizationId);
  return stored || takenSlugs(userId).has(slug);
}

export function upsertProfile(organizationId: string, profile: ProfileInput) {
  const next = studioProfileSchema.parse({ ...profile, id: organizationId, organizationId });
  const index = db.profiles.findIndex((item) => item.organizationId === organizationId);
  if (index >= 0) {
    db.profiles[index] = next;
  } else {
    db.profiles.push(next);
  }
  saveMockRecords();
  return next;
}

function blankProfile(organizationId: string): ProfileInput {
  const name = db.organizations.find((item) => item.id === organizationId)?.displayName ?? "studio";
  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "studio";
  return profileInputSchema.parse({ slug, bio: "", published: false });
}

export function presentDraft(userId: string) {
  const draft = readDraft(userId);
  if (draft.profile) {
    return draft;
  }
  const membership = db.memberships.find((item) => item.userId === userId && (item.role === "owner" || item.role === "manager"));
  const stored = membership ? db.profiles.find((item) => item.organizationId === membership.organizationId) : undefined;
  return stored ? { ...draft, profile: toProfileInput(stored) } : draft;
}

export function handleProfile(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const opened = gate();
  if ("error" in opened) {
    return opened;
  }
  if (path !== "/profile") {
    return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
  }
  const stored = db.profiles.find((item) => item.organizationId === opened.organizationId);
  if (method === "GET") {
    const profile = stored ? toProfileInput(stored) : blankProfile(opened.organizationId);
    return {
      data: {
        profile,
        services: db.services
          .filter((item) => item.organizationId === opened.organizationId && item.visibility === "published")
          .map((item) => ({ id: item.id, name: item.name })),
        artists: db.branches
          .filter((item) => item.organizationId === opened.organizationId)
          .flatMap((branch) => artistsFor(branch))
          .filter((item, index, list) => list.findIndex((other) => other.id === item.id) === index),
        preview: publicPreview(opened.organizationId, profile),
      },
    };
  }
  if (method !== "POST") {
    return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
  }
  const parsed = profileInputSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the highlighted fields.", { slug: ["slug"] });
  }
  if (slugTaken(parsed.data.slug, opened.userId, opened.organizationId)) {
    return failure("VALIDATION", "That public address is already used.", { slug: ["slug"] });
  }
  upsertProfile(opened.organizationId, parsed.data);
  const draft = readDraft(opened.userId);
  writeDraft({ ...draft, profile: parsed.data });
  return { data: { profile: parsed.data } };
}

export function offeredArtistIds(branchId: string, serviceId: string, candidates: { id: string }[]) {
  const rows = db.eligibility.filter((item) => item.branchId === branchId && item.serviceId === serviceId);
  if (rows.length === 0) {
    return candidates.map((item) => item.id);
  }
  const allowed = new Set(rows.filter((item) => item.eligible).map((item) => item.userId));
  return candidates.map((item) => item.id).filter((id) => allowed.has(id));
}

export function handleEligibility(serviceId: string, method: string, body: unknown, organizationId: string): { data: unknown } | { error: ApiErrorBody } {
  const service = db.services.find((item) => item.id === serviceId && item.organizationId === organizationId);
  if (!service) {
    return denied();
  }
  if (method === "GET") {
    return { data: { cells: matrix(organizationId, serviceId) } };
  }
  if (method !== "POST") {
    return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
  }
  const parsed = eligibilitySaveSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the highlighted fields.", { close: ["hours"] });
  }
  if (parsed.data.cells.some((cell) => cell.eligible && cell.close <= cell.open)) {
    return failure("VALIDATION", "Closing time must be after opening time.", { close: ["hours"] });
  }
  db.eligibility = db.eligibility.filter((item) => item.serviceId !== serviceId || item.organizationId !== organizationId);
  for (const cell of parsed.data.cells) {
    db.eligibility.push(
      eligibilityCellSchema.parse({
        id: `elig_${serviceId}_${cell.branchId}_${cell.userId}`,
        organizationId,
        serviceId,
        ...cell,
      }),
    );
  }
  saveMockRecords();
  return { data: { cells: matrix(organizationId, serviceId) } };
}

function matrix(organizationId: string, serviceId: string) {
  const branches = db.branches.filter((item) => item.organizationId === organizationId);
  const staff = db.memberships.filter(
    (item) => item.organizationId === organizationId && item.status === "active" && (item.role === "artist" || item.role === "owner"),
  );
  const seen = new Set<string>();
  return staff.flatMap((member) => {
    const allowed = member.branchScope ? branches.filter((item) => item.id === member.branchScope) : branches;
    return allowed.flatMap((branch) => {
      const key = `${member.userId}:${branch.id}`;
      if (seen.has(key)) {
        return [];
      }
      seen.add(key);
      const saved = db.eligibility.find(
        (item) => item.serviceId === serviceId && item.branchId === branch.id && item.userId === member.userId,
      );
      return [
        {
          userId: member.userId,
          artistName: personName(member.userId),
          branchId: branch.id,
          branchName: branch.name,
          eligible: saved?.eligible ?? true,
          open: saved?.open ?? branch.hours.mon.open,
          close: saved?.close ?? branch.hours.mon.close,
        },
      ];
    });
  });
}
