import { recordAudit } from "@/mocks/audit-log";
import { connectQueue, planCatalog, tenantDetail } from "@/mocks/admin-read";
import { failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { planSchema } from "@/schemas/plan";

function reasonOf(body: unknown) {
  const reason = body && typeof body === "object" && "reason" in body ? String(body.reason).trim() : "";
  if (!reason) {
    return failure("VALIDATION", "Enter a reason.", { reason: ["Enter a reason."] });
  }
  return reason;
}

function organization(id: string) {
  return db.organizations.find((item) => item.id === id && !item.platform) ?? null;
}

function done(id: string) {
  saveMockRecords();
  return { data: tenantDetail(id) };
}

export function suspendTenant(id: string, body: unknown, next: "suspended" | "active") {
  const reason = reasonOf(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const tenant = organization(id);
  if (!tenant) {
    return failure("NOT_FOUND", "That tenant was not found.", { id: ["Unknown id"] });
  }
  const before = tenant.tenantState;
  tenant.tenantState = next;
  recordAudit({ tenantId: id, action: next === "suspended" ? "suspend" : "reactivate", reason, before, after: next });
  return done(id);
}

export function adjustEntitlement(id: string, body: unknown) {
  const reason = reasonOf(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const tenant = organization(id);
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  if (!tenant) {
    return failure("NOT_FOUND", "That tenant was not found.", { id: ["Unknown id"] });
  }
  const before = `${tenant.trialEndsOn}|${tenant.seatQuota}|${tenant.featureOverrides.join(",")}`;
  if (typeof record.trialEndsOn === "string") {
    tenant.trialEndsOn = record.trialEndsOn;
  }
  const seats = Number(record.seatQuota);
  if (Number.isInteger(seats) && seats >= 0) {
    tenant.seatQuota = seats;
  }
  const feature = String(record.feature ?? "").trim();
  if (feature && !tenant.featureOverrides.includes(feature)) {
    tenant.featureOverrides.push(feature);
  }
  recordAudit({ tenantId: id, action: "entitlement", reason, before, after: `${tenant.trialEndsOn}|${tenant.seatQuota}|${tenant.featureOverrides.join(",")}` });
  return done(id);
}

export function addSupportFlag(id: string, body: unknown) {
  const reason = reasonOf(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const tenant = organization(id);
  const flag = body && typeof body === "object" && "flag" in body ? String(body.flag).trim() : "";
  if (!tenant || !flag) {
    return failure("VALIDATION", "Enter a support flag.", { flag: ["Enter a support flag."] });
  }
  tenant.supportFlags.push(flag);
  recordAudit({ tenantId: id, action: "support-flag", reason, before: "", after: flag });
  return done(id);
}

export function requestSupportAccess(id: string, body: unknown) {
  const reason = reasonOf(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const tenant = organization(id);
  const days = Number(body && typeof body === "object" && "days" in body ? body.days : 0);
  if (!tenant || !Number.isInteger(days) || days < 1) {
    return failure("VALIDATION", "Enter a duration in days.", { days: ["Enter a duration in days."] });
  }
  const until = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
  tenant.supportAccessUntil = until;
  tenant.supportAccessReason = reason;
  recordAudit({ tenantId: id, action: "support-access", reason, before: "", after: until });
  return done(id);
}

function cents(value: string) {
  const match = /^(\d+)(?:\.(\d{2}))?$/.exec(value.trim());
  if (!match?.[1]) {
    return null;
  }
  return Number(match[1]) * 100 + Number(match[2] ?? "0");
}

export function editPlan(body: unknown) {
  const reason = reasonOf(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const plan = db.plans.find((item) => item.id === String(record.planId ?? ""));
  const price = cents(String(record.price ?? ""));
  const seats = Number(record.seats);
  const branches = Number(record.branches);
  const trialDays = Number(record.trialDays);
  const features = String(record.features ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  if (!plan || price === null || !Number.isInteger(seats) || seats < 1 || !Number.isInteger(branches) || branches < 1 || !Number.isInteger(trialDays) || trialDays < 0 || features.length === 0) {
    return failure("VALIDATION", "Check the plan fields.", { plan: ["Check the plan fields."] });
  }
  const before = `${plan.name} ${plan.monthlyPriceCents}`;
  const next = planSchema.parse({
    ...plan,
    name: String(record.name ?? plan.name).trim() || plan.name,
    seats,
    branches,
    trialDays,
    monthlyPriceCents: price,
    features,
  });
  Object.assign(plan, next);
  recordAudit({ tenantId: "", action: "plan", reason, before, after: `${plan.name} ${plan.monthlyPriceCents}` });
  saveMockRecords();
  return { data: planCatalog() };
}

export function reviewConnect(id: string, body: unknown, kind: "approve" | "remediation") {
  const reason = reasonOf(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const request = db.connectRequests.find((item) => item.id === id);
  if (!request) {
    return failure("NOT_FOUND", "That request was not found.", { id: ["Unknown id"] });
  }
  const message = body && typeof body === "object" && "message" in body ? String(body.message).trim() : "";
  if (kind === "remediation" && !message) {
    return failure("VALIDATION", "Enter a message for the studio owner.", { message: ["Enter a message for the studio owner."] });
  }
  const before = request.status;
  request.status = kind === "approve" ? "approved" : "remediation";
  if (kind === "remediation") {
    request.message = message;
    const account = db.connectAccounts.find((item) => item.organizationId === request.organizationId);
    if (account) {
      account.remediationMessage = message;
    }
  }
  request.history.push({ at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"), actorId: "admin", action: kind, reason });
  recordAudit({ tenantId: request.organizationId, action: kind === "approve" ? "connect-approve" : "connect-remediation", reason, before, after: request.status });
  saveMockRecords();
  return { data: connectQueue() };
}
