import { featureOn } from "@/lib/flags";
import { recordAudit } from "@/mocks/audit-log";
import { failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { useSessionStore } from "@/stores/session-store";

function reasonOf(body: unknown) {
  const reason = body && typeof body === "object" && "reason" in body ? String(body.reason).trim() : "";
  return reason || null;
}

function needReason(body: unknown) {
  const reason = reasonOf(body);
  return reason ?? failure("VALIDATION", "Enter a reason.", { reason: ["Enter a reason."] });
}

export function flagState(key: string) {
  const organizationId = useSessionStore.getState().organizationId;
  const enabled = key === "loyalty" || key === "reports-export" ? featureOn(organizationId, key) : true;
  return { data: { enabled } };
}

export function flagList() {
  return db.flags.map((flag) => ({ ...flag }));
}

export function updateFlag(id: string, body: unknown) {
  const reason = needReason(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const flag = db.flags.find((item) => item.id === id);
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const mode = String(record.mode ?? "");
  if (!flag || !["on", "off", "percent", "list"].includes(mode)) {
    return failure("VALIDATION", "Choose a rollout.", { mode: ["Choose a rollout."] });
  }
  const before = flag.mode;
  flag.mode = mode as typeof flag.mode;
  flag.percent = Math.min(100, Math.max(0, Number(record.percent) || 0));
  flag.plans = String(record.plans ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  flag.tenants = String(record.tenants ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  flag.history.push({ at: stamp(), reason, before, after: flag.mode });
  recordAudit({ tenantId: flag.tenants[0] ?? "", action: "flag", reason, before, after: `${flag.name} ${flag.mode}` });
  saveMockRecords();
  return { data: flagList() };
}

export function monitoring() {
  const failed = db.webhooks.filter((item) => item.status === "failed").length;
  return {
    providers: [
      { name: "Payments", status: failed ? "attention" : "healthy" },
      { name: "Email", status: db.webhooks.some((item) => item.provider === "email" && item.status === "failed") ? "degraded" : "healthy" },
      { name: "Notifications", status: db.webhooks.some((item) => item.provider === "notifications" && item.status !== "delivered") ? "retrying" : "healthy" },
    ],
    webhooks: db.webhooks,
    costMinor: db.webhooks.reduce((sum, item) => sum + item.costMinor, 0),
    trend: [
      { day: "Dec 11", delivered: 4, failed: 0 },
      { day: "Dec 12", delivered: 3, failed: 1 },
      { day: "Dec 13", delivered: 2, failed: 0 },
    ],
  };
}

export function supportView() {
  return { tickets: db.tickets, incidents: db.incidents, steps: db.recoverySteps };
}

export function replyTicket(id: string, body: unknown) {
  const reason = needReason(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const ticket = db.tickets.find((item) => item.id === id);
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const reply = String(record.reply ?? "").trim();
  const status = String(record.status ?? ticket?.status ?? "");
  if (!ticket || !reply || !["open", "pending", "resolved"].includes(status)) {
    return failure("VALIDATION", "Enter a reply and a status.", { reply: ["Enter a reply and a status."] });
  }
  const before = ticket.status;
  ticket.status = status as typeof ticket.status;
  ticket.messages.push({ at: stamp(), author: "Platform admin", body: reply });
  recordAudit({ tenantId: ticket.tenantId, action: "support-reply", reason, before, after: `${status}: ${reply}` });
  saveMockRecords();
  return { data: supportView() };
}

export function tickRecovery(id: string, body: unknown) {
  const reason = needReason(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const step = db.recoverySteps.find((item) => item.id === id);
  if (!step) {
    return failure("NOT_FOUND", "That step was not found.", { id: ["Unknown id"] });
  }
  step.done = !step.done;
  recordAudit({ tenantId: "", action: "recovery", reason, before: step.label, after: step.done ? "done" : "open" });
  saveMockRecords();
  return { data: supportView() };
}

export function auditView(query: URLSearchParams) {
  const tenant = query.get("tenant") ?? "";
  const reason = (query.get("reason") ?? "").trim();
  if (tenant && !reason) {
    return failure("VALIDATION", "Enter a reason.", { reason: ["Enter a reason."] });
  }
  if (tenant && reason) {
    recordAudit({ tenantId: tenant, action: "audit-view", reason, before: "", after: tenant });
  }
  const actor = (query.get("actor") ?? "").trim().toLowerCase();
  const action = query.get("action") ?? "";
  const from = query.get("from") ?? "";
  const rows = db.auditLog.filter((item) => {
    if (tenant && item.tenantId !== tenant) return false;
    if (action && item.action !== action) return false;
    if (from && item.at.slice(0, 10) < from) return false;
    if (actor && !`${item.actorId} ${item.role}`.toLowerCase().includes(actor)) return false;
    return true;
  });
  return { data: rows.slice(-40).reverse() };
}

export function governanceLists() {
  return { requests: db.dataRequests, retention: db.retention, reviews: db.accessReviews };
}

export function reviewRequest(id: string, next: "approved" | "rejected" | "completed", body: unknown) {
  const reason = needReason(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const request = db.dataRequests.find((item) => item.id === id);
  if (!request) {
    return failure("NOT_FOUND", "That request was not found.", { id: ["Unknown id"] });
  }
  if (next === "completed" && request.status !== "approved") {
    return failure("VALIDATION", "Approve the request before completing it.", { status: ["approved"] });
  }
  if ((next === "approved" || next === "rejected") && request.status !== "pending") {
    return failure("VALIDATION", "That request is already decided.", { status: [request.status] });
  }
  const before = request.status;
  request.status = next;
  recordAudit({ tenantId: request.tenantId, action: "data-request", reason, before, after: next });
  saveMockRecords();
  return { data: governanceLists() };
}

export function saveRetention(id: string, body: unknown) {
  const reason = needReason(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const row = db.retention.find((item) => item.id === id);
  const months = Number(body && typeof body === "object" && "months" in body ? body.months : 0);
  if (!row || !Number.isInteger(months) || months < 1) {
    return failure("VALIDATION", "Enter a retention period in months.", { months: ["Enter a retention period in months."] });
  }
  const before = String(row.months);
  row.months = months;
  recordAudit({ tenantId: "", action: "retention", reason, before, after: String(months) });
  saveMockRecords();
  return { data: governanceLists() };
}

export function markReview(id: string, body: unknown) {
  const reason = needReason(body);
  if (typeof reason !== "string") {
    return reason;
  }
  const row = db.accessReviews.find((item) => item.id === id);
  if (!row) {
    return failure("NOT_FOUND", "That review was not found.", { id: ["Unknown id"] });
  }
  const before = row.reviewedOn;
  row.reviewedOn = stamp().slice(0, 10);
  recordAudit({ tenantId: "", action: "access-review", reason, before, after: row.reviewedOn });
  saveMockRecords();
  return { data: governanceLists() };
}
