import { can } from "@/lib/permissions";
import { recordAudit } from "@/mocks/audit-log";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { taxInputSchema, taxProfileSchema, type TaxProfile } from "@/schemas/tax";
import { useSessionStore } from "@/stores/session-store";

const OVERLAP = "Those dates overlap an existing rate for this jurisdiction.";
const DATES = "The end date must be after the start date.";
const LOCKED = "Published versions are immutable.";

export function handleTax(path: string, method: string, body: unknown) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.taxes.configure")) {
    return denied();
  }
  const parts = new URL(path, "http://mock.local").pathname.split("/").filter(Boolean);
  const id = parts[1] ?? "";
  if (method === "GET" && !id) {
    return { data: { profiles: db.taxProfiles.filter((item) => item.organizationId === session.organizationId).map(present) } };
  }
  if (method === "GET" && id) {
    const profile = owned(id, session.organizationId);
    return profile ? { data: present(profile) } : failure("NOT_FOUND", "That tax profile was not found.", { id: ["Unknown id"] });
  }
  if (method === "POST" && !id) {
    return create(session.organizationId, body);
  }
  if (method === "POST" && parts[2] === "archive") {
    return archive(id, session.organizationId);
  }
  if (method === "POST" && id) {
    return update(id, session.organizationId, body);
  }
  return failure("NOT_FOUND", "That tax profile was not found.", { id: ["Unknown id"] });
}

function create(organizationId: string, body: unknown) {
  const parsed = readInput(body);
  if ("error" in parsed) {
    return parsed;
  }
  const profile = taxProfileSchema.parse({
    id: `tax_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    ...parsed.fields,
    status: parsed.publish ? "published" : "draft",
    version: 1,
  });
  if (parsed.publish && conflicts(profile)) {
    return failure("VALIDATION", OVERLAP, { jurisdiction: ["overlap"] });
  }
  db.taxProfiles.push(profile);
  if (profile.status === "published") {
    recordAudit({ tenantId: organizationId, action: "tax-publish", reason: "Tax setting published", before: "", after: "published" });
  }
  saveMockRecords();
  return { data: { profiles: db.taxProfiles.filter((item) => item.organizationId === organizationId).map(present) } };
}

function update(id: string, organizationId: string, body: unknown) {
  const current = owned(id, organizationId);
  if (!current) {
    return failure("NOT_FOUND", "That tax profile was not found.", { id: ["Unknown id"] });
  }
  if (current.status === "published") {
    return failure("VALIDATION", LOCKED, { status: ["published"] });
  }
  const parsed = readInput(body);
  if ("error" in parsed) {
    return parsed;
  }
  const next = taxProfileSchema.parse({
    ...current,
    ...parsed.fields,
    status: parsed.publish ? "published" : current.status,
    version: parsed.publish ? current.version : current.version,
  });
  if (next.status === "published" && conflicts(next)) {
    return failure("VALIDATION", OVERLAP, { jurisdiction: ["overlap"] });
  }
  if (parsed.publish) {
    recordAudit({ tenantId: organizationId, action: "tax-publish", reason: "Tax setting published", before: current.status, after: "published" });
  }
  replace(next);
  return { data: present(next) };
}

function archive(id: string, organizationId: string) {
  const current = owned(id, organizationId);
  if (!current) {
    return failure("NOT_FOUND", "That tax profile was not found.", { id: ["Unknown id"] });
  }
  const next = { ...current, status: "archived" as const };
  replace(next);
  return { data: present(next) };
}

function readInput(body: unknown) {
  const parsed = taxInputSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the highlighted fields.", { form: ["invalid"] });
  }
  const name = parsed.data.name.trim();
  const jurisdiction = parsed.data.jurisdiction.trim();
  const rateBps = parseRate(parsed.data.rate);
  if (!name || !jurisdiction || !parsed.data.effectiveFrom || rateBps === null) {
    return failure("VALIDATION", "Name, jurisdiction, rate, and start date are required.", { name: ["required"] });
  }
  if (parsed.data.effectiveTo && parsed.data.effectiveTo <= parsed.data.effectiveFrom) {
    return failure("VALIDATION", DATES, { effectiveTo: ["order"] });
  }
  return {
    publish: parsed.data.publish,
    fields: {
      name,
      jurisdiction,
      rateBps,
      inclusive: parsed.data.inclusive,
      effectiveFrom: parsed.data.effectiveFrom,
      effectiveTo: parsed.data.effectiveTo,
      exemption: parsed.data.exemption,
    },
  };
}

function conflicts(candidate: TaxProfile) {
  if (candidate.exemption || candidate.status !== "published") {
    return false;
  }
  const next = span(candidate.effectiveFrom, candidate.effectiveTo);
  return db.taxProfiles.some((item) => {
    if (item.id === candidate.id || item.organizationId !== candidate.organizationId || item.status !== "published" || item.exemption) {
      return false;
    }
    if (item.jurisdiction.trim().toLowerCase() !== candidate.jurisdiction.trim().toLowerCase()) {
      return false;
    }
    const current = span(item.effectiveFrom, item.effectiveTo);
    return next.start <= current.end && current.start <= next.end;
  });
}

function span(from: string, to: string) {
  return { start: from, end: to || "9999-12-31" };
}

function parseRate(value: string) {
  const trimmed = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const [whole, fraction = ""] = trimmed.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

function present(profile: TaxProfile) {
  const major = Math.floor(profile.rateBps / 100);
  const minor = (profile.rateBps % 100).toString().padStart(2, "0");
  return { ...profile, rateLabel: `${major}.${minor}%` };
}

function owned(id: string, organizationId: string) {
  return db.taxProfiles.find((item) => item.id === id && item.organizationId === organizationId) ?? null;
}

function replace(profile: TaxProfile) {
  const index = db.taxProfiles.findIndex((item) => item.id === profile.id);
  if (index >= 0) {
    db.taxProfiles[index] = profile;
    saveMockRecords();
  }
}
