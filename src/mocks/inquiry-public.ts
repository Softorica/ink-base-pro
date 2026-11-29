import { civilToday, withinHours } from "@/lib/studio-dates";
import { artistsFor, failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import type { ApiErrorBody } from "@/schemas/common";
import { WEEKDAYS, type BranchHours } from "@/schemas/branch";
import {
  INQUIRY_RATE_LIMIT,
  INQUIRY_RATE_WINDOW_MS,
  inquiryFieldErrors,
  inquiryInputSchema,
  inquirySchema,
  type Inquiry,
} from "@/schemas/inquiries";

const DAY = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };

export function handlePublicInquiry(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const [pathname] = path.split("?");
  const parts = (pathname ?? "").split("/").filter(Boolean);
  const slug = parts[2] ? decodeURIComponent(parts[2]) : "";
  if (parts[0] !== "public" || parts[1] !== "studios" || parts[3] !== "inquiries" || !slug) {
    return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
  }
  const profile = db.profiles.find((item) => item.slug === slug && item.published);
  const organization = profile ? db.organizations.find((item) => item.id === profile.organizationId) : undefined;
  if (!profile || !organization) {
    return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
  }
  if (method === "GET") {
    return { data: context(organization.id, organization.displayName) };
  }
  if (method === "POST") {
    return create(organization.id, body);
  }
  return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
}

function context(organizationId: string, studioName: string) {
  const branches = db.branches.filter((item) => item.organizationId === organizationId);
  const now = new Date();
  const artists = branches.flatMap((branch) => artistsFor(branch));
  const unique = artists.filter((artist, index) => artists.findIndex((item) => item.id === artist.id) === index);
  return {
    studioName,
    closed: branches.length > 0 && branches.every((branch) => !openNow(branch, now)),
    hours: branches.map((branch) => ({ branch: branch.name, summary: hoursSummary(branch.hours) })),
    services: db.services
      .filter((item) => item.organizationId === organizationId && item.visibility === "published")
      .map((item) => ({ id: item.id, name: item.name })),
    artists: unique,
  };
}

function create(organizationId: string, body: unknown) {
  const parsed = inquiryInputSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the highlighted fields.", { form: ["invalid"] });
  }
  if (parsed.data.company.trim()) {
    return failure("VALIDATION", "This inquiry was rejected.", { form: ["spam"] });
  }
  const fields = inquiryFieldErrors(parsed.data);
  if (Object.keys(fields).length > 0) {
    return failure("VALIDATION", "Check the highlighted fields.", fields);
  }
  const email = parsed.data.email.trim().toLowerCase();
  const recent = db.inquiries.filter(
    (item) => item.organizationId === organizationId && item.email.toLowerCase() === email && Date.now() - Date.parse(item.createdAt) < INQUIRY_RATE_WINDOW_MS,
  );
  if (recent.length >= INQUIRY_RATE_LIMIT) {
    return failure("VALIDATION", "Too many inquiries from this contact. Try again later.", { email: ["rateLimited"] });
  }
  const description = parsed.data.description.trim();
  const duplicate = recent.find((item) => item.description === description && Date.now() - Date.parse(item.createdAt) < 15000);
  if (duplicate) {
    return { data: { id: duplicate.id } };
  }
  const serviceId = known(parsed.data.serviceId, db.services.some((item) => item.id === parsed.data.serviceId && item.organizationId === organizationId));
  const artistId = known(parsed.data.artistId, context(organizationId, "").artists.some((item) => item.id === parsed.data.artistId));
  const at = stamp();
  const inquiry: Inquiry = inquirySchema.parse({
    id: `inq_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    source: cleanSource(parsed.data.source),
    createdAt: at,
    updatedAt: at,
    consent: true,
    stage: "new",
    name: parsed.data.name.trim(),
    email,
    phone: parsed.data.phone.trim(),
    style: parsed.data.style.trim(),
    placement: parsed.data.placement.trim(),
    budgetMinor: Number(parsed.data.budget.trim()) * 100,
    description,
    attachments: parsed.data.attachments,
    serviceId,
    artistId,
    messages: [{ id: `msg_${crypto.randomUUID().slice(0, 8)}`, at, authorId: "guest", body: description }],
  });
  db.inquiries.push(inquiry);
  saveMockRecords();
  return { data: { id: inquiry.id } };
}

function known(id: string, allowed: boolean) {
  return id && allowed ? id : "";
}

function cleanSource(value: string) {
  const source = value.trim().replace(/\s+/g, " ").slice(0, 40);
  return source || "public form";
}

function openNow(branch: (typeof db.branches)[number], now: Date) {
  const day = civilToday(branch.timezone, now);
  return withinHours(day, localTime(branch.timezone, now), branch.hours, branch.timezone);
}

function localTime(timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

function hoursSummary(hours: BranchHours) {
  const open = WEEKDAYS.filter((day) => !hours[day].closed);
  const closed = WEEKDAYS.filter((day) => hours[day].closed);
  const first = open[0] ? hours[open[0]] : null;
  const uniform = Boolean(first && open.every((day) => hours[day].open === first.open && hours[day].close === first.close));
  const openText = !first || !open[0] ? "" : uniform ? `${DAY[open[0]]}-${DAY[open[open.length - 1] ?? open[0]]} ${first.open}-${first.close}` : open.map((day) => `${DAY[day]} ${hours[day].open}-${hours[day].close}`).join(", ");
  const closedText = closed.map((day) => `${DAY[day]} closed`).join(", ");
  return [openText, closedText].filter(Boolean).join(", ");
}
