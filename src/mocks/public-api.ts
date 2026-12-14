import { artistsFor, denied, failure } from "@/mocks/booking-access";
import { branchOffered } from "@/mocks/eligibility-write";
import { db, saveMockRecords } from "@/mocks/db";
import { handlePublicInquiry } from "@/mocks/inquiry-public";
import { handlePublicBooking } from "@/mocks/public-booking";
import { formatMinor } from "@/lib/money";
import { can } from "@/lib/permissions";
import type { ApiErrorBody } from "@/schemas/common";
import { embedSettingsSchema, originIssue, type EmbedSettings } from "@/schemas/embed";
import type { PublicStudioView } from "@/schemas/public-studio";
import { useSessionStore } from "@/stores/session-store";

function gate(): { organizationId: string } | { error: ApiErrorBody } {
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
  return { organizationId: session.organizationId };
}

export function presentStudio(organizationId: string): PublicStudioView | null {
  const profile = db.profiles.find((item) => item.organizationId === organizationId);
  const organization = db.organizations.find((item) => item.id === organizationId);
  if (!profile || !organization) {
    return null;
  }
  const branches = db.branches.filter((item) => item.organizationId === organizationId && item.status !== "disabled" && branchOffered(item.id));
  return {
    slug: profile.slug,
    name: profile.title.trim() || organization.displayName,
    bio: profile.bio,
    published: profile.published,
    instagram: profile.instagram,
    website: profile.website,
    logo: profile.logo,
    photos: profile.photos,
    branches: branches.map((branch) => ({
      id: branch.id,
      name: branch.name,
      location: `${branch.name}, ${branch.address.city}, ${branch.address.region}`,
    })),
    services: db.services
      .filter((item) => item.organizationId === organizationId && item.visibility === "published")
      .map((item) => ({
        id: item.id,
        name: item.name,
        durationMinutes: item.durationMinutes,
        priceLabel: formatMinor(item.price.amountMinor, item.price.currency),
      })),
    portfolio: profile.portfolio
      .filter((item) => item.consent)
      .map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        gallery: item.gallery,
        coverUrl: item.coverUrl,
        coverName: item.coverName,
      })),
    artists: branches.flatMap((branch) => artistsFor(branch).map((artist) => ({ ...artist, branchId: branch.id }))),
  };
}

function defaultSettings(organizationId: string): EmbedSettings {
  return { id: organizationId, organizationId, theme: "dark", size: "standard", origin: "", branchId: "" };
}

export function routePublic(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  if (path.includes("/inquiries")) {
    return handlePublicInquiry(path, method, body);
  }
  if (/\/(availability|booking-holds|checkout|payments|bookings)(\/|$|\?)/.test(path)) {
    return handlePublicBooking(path, method, body);
  }
  return handlePublic(path, method);
}

function handlePublic(path: string, method: string): { data: unknown } | { error: ApiErrorBody } {
  if (method !== "GET") {
    return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
  }
  const [pathname] = path.split("?");
  const parts = (pathname ?? "").split("/").filter(Boolean);
  if (parts.length !== 3 || parts[0] !== "public" || parts[1] !== "studios" || !parts[2]) {
    return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
  }
  const slug = decodeURIComponent(parts[2]);
  const profile = db.profiles.find((item) => item.slug === slug && item.published);
  const view = profile ? presentStudio(profile.organizationId) : null;
  if (!view) {
    return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
  }
  return { data: view };
}

export function handleEmbed(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const opened = gate();
  if ("error" in opened) {
    return opened;
  }
  if (path !== "/embed") {
    return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
  }
  const view = presentStudio(opened.organizationId);
  if (!view) {
    return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
  }
  const current = db.embeds.find((item) => item.organizationId === opened.organizationId) ?? defaultSettings(opened.organizationId);
  if (method === "GET") {
    return { data: { settings: current, view, branches: view.branches } };
  }
  if (method !== "POST") {
    return failure("NOT_FOUND", "That record is not in the mock data.", { id: ["Unknown id"] });
  }
  const parsed = embedSettingsSchema.omit({ id: true, organizationId: true }).safeParse(body);
  if (!parsed.success || originIssue(parsed.data.origin)) {
    return failure("VALIDATION", "Check the highlighted fields.", { origin: ["origin"] });
  }
  const next = embedSettingsSchema.parse({ ...parsed.data, id: opened.organizationId, organizationId: opened.organizationId });
  const index = db.embeds.findIndex((item) => item.organizationId === opened.organizationId);
  if (index >= 0) {
    db.embeds[index] = next;
  } else {
    db.embeds.push(next);
  }
  saveMockRecords();
  return { data: { settings: next, view, branches: view.branches } };
}
