import { writeBranchEligibility } from "@/mocks/eligibility-write";
import { recordAudit } from "@/mocks/audit-log";
import { failure, personName } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { settingsGate, zodIssues } from "@/mocks/settings-gate";
import { closureSchema, defaultHours } from "@/schemas/branch";
import { branchSchema } from "@/schemas/entities";
import { branchInputSchema } from "@/schemas/onboarding";

function branchLimit(organizationId: string) {
  const org = db.organizations.find((item) => item.id === organizationId);
  const subscription = db.subscriptions.find((item) => item.organizationId === organizationId);
  const plan = db.plans.find((item) => item.id === subscription?.planId);
  return org?.branchQuota || plan?.branches || 1;
}

function activeCount(organizationId: string) {
  return db.branches.filter((item) => item.organizationId === organizationId && item.status !== "disabled").length;
}

function presentBranch(item: (typeof db.branches)[number]) {
  return {
    id: item.id,
    name: item.name,
    status: item.status,
    timezone: item.timezone,
    line1: item.address.line1,
    city: item.address.city,
    region: item.address.region,
    postalCode: item.address.postalCode,
    appointmentPolicy: item.appointmentPolicy,
    hours: item.hours,
    closures: item.closures,
  };
}

function opened() {
  return settingsGate("studio.branches.manage");
}

export function listBranches() {
  const session = opened();
  if ("error" in session) {
    return session;
  }
  const organizationId = session.organizationId;
  const services = db.services.filter((item) => item.organizationId === organizationId && item.visibility === "published");
  const seen = new Set<string>();
  const staff = db.memberships.flatMap((item) => {
    if (item.organizationId !== organizationId || item.status !== "active" || (item.role !== "owner" && item.role !== "artist") || seen.has(item.userId)) {
      return [];
    }
    seen.add(item.userId);
    return [{ id: item.userId, name: personName(item.userId) }];
  });
  return {
    data: {
      limit: branchLimit(organizationId),
      used: activeCount(organizationId),
      services: services.map((item) => ({ id: item.id, name: item.name })),
      staff,
      branches: db.branches.filter((item) => item.organizationId === organizationId).map(presentBranch),
    },
  };
}

export function createBranch(body: unknown) {
  const session = opened();
  if ("error" in session) {
    return session;
  }
  const record = typeof body === "object" && body ? body as Record<string, unknown> : {};
  const parsed = branchInputSchema.safeParse({ ...record, id: "new" });
  if (!parsed.success) {
    return failure("VALIDATION", "Check the branch.", zodIssues(parsed.error));
  }
  const organizationId = session.organizationId;
  const staffIds = stringList(record.staffIds);
  const serviceIds = stringList(record.serviceIds);
  const services = db.services.filter((item) => item.organizationId === organizationId && item.visibility === "published");
  const summary = `${parsed.data.name} · ${parsed.data.timezone}`;
  const servicesWarning = services.length === 0 || staffIds.length === 0 || serviceIds.length === 0;
  if (record.intent === "preview") {
    return { data: { summary, servicesWarning } };
  }
  if (activeCount(organizationId) >= branchLimit(organizationId)) {
    return failure("VALIDATION", "This plan has no room for another branch.", { quota: ["branchLimit"] });
  }
  const id = `br_${crypto.randomUUID().slice(0, 8)}`;
  const branch = branchSchema.parse({
    id,
    organizationId,
    name: parsed.data.name,
    timezone: parsed.data.timezone,
    address: { line1: parsed.data.line1, city: parsed.data.city, region: parsed.data.region, postalCode: parsed.data.postalCode, country: "US" },
    hours: parsed.data.hours,
    appointmentPolicy: parsed.data.appointmentPolicy,
  });
  db.branches.push(branch);
  const warning = writeBranchEligibility(organizationId, id, branch.hours, staffIds, serviceIds);
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Branch activated", before: "", after: summary });
  saveMockRecords();
  return { data: { id, summary, servicesWarning: warning } };
}

function stringList(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export function updateBranch(id: string, body: unknown) {
  const session = opened();
  if ("error" in session) {
    return session;
  }
  const branch = db.branches.find((item) => item.id === id && item.organizationId === session.organizationId);
  if (!branch) {
    return failure("NOT_FOUND", "That branch was not found.", { id: ["Unknown id"] });
  }
  const record = typeof body === "object" && body ? body as Record<string, unknown> : {};
  if (record.intent === "disable") {
    if (branch.status !== "disabled" && activeCount(session.organizationId) <= 1) {
      return failure("VALIDATION", "Keep at least one active branch.", { status: ["last"] });
    }
    const before = branch.status;
    branch.status = "disabled";
    recordAudit({ tenantId: session.organizationId, action: "settings", reason: "Branch disabled", before, after: branch.name });
    saveMockRecords();
    const next = db.branches.find((item) => item.organizationId === session.organizationId && item.status !== "disabled");
    return { data: { id: branch.id, nextBranchId: next?.id ?? "" } };
  }
  if (record.intent === "closure") {
    const parsed = closureSchema.safeParse({ id: `cls_${crypto.randomUUID().slice(0, 8)}`, from: record.from, to: record.to, reason: record.reason });
    if (!parsed.success || parsed.data.to < parsed.data.from) {
      return failure("VALIDATION", "Enter a closure date range and a reason.", { from: ["required"] });
    }
    branch.closures.push(parsed.data);
    recordAudit({ tenantId: session.organizationId, action: "settings", reason: "Closure saved", before: branch.name, after: `${parsed.data.from} ${parsed.data.reason}` });
    saveMockRecords();
    return { data: presentBranch(branch) };
  }
  const parsed = branchInputSchema.safeParse({ ...record, id: branch.id, hours: record.hours ?? defaultHours() });
  if (!parsed.success) {
    return failure("VALIDATION", "Check the branch.", zodIssues(parsed.error));
  }
  const before = branch.name;
  branch.name = parsed.data.name;
  branch.timezone = parsed.data.timezone;
  branch.address = { line1: parsed.data.line1, city: parsed.data.city, region: parsed.data.region, postalCode: parsed.data.postalCode, country: "US" };
  branch.hours = parsed.data.hours;
  branch.appointmentPolicy = parsed.data.appointmentPolicy;
  recordAudit({ tenantId: session.organizationId, action: "settings", reason: "Branch hours saved", before, after: branch.name });
  saveMockRecords();
  return { data: presentBranch(branch) };
}
