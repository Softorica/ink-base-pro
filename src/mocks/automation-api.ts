import { recordAudit } from "@/mocks/audit-log";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { deliverMail } from "@/mocks/notify";
import { automationRuleSchema, executionSchema, RULE_EVENTS, type AutomationRule } from "@/schemas/automation";
import type { Booking } from "@/schemas/entities";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

const HOUR = 3_600_000;
const LIMIT = 20;

export function handleAutomation(path: string, method: string, body: unknown) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.marketing", session.organizationId)) return denied();
  const url = new URL(path, "http://mock.local");
  const record = typeof body === "object" && body ? body as Record<string, unknown> : {};
  if (url.pathname === "/automation" && method === "GET") return { data: present(session.organizationId) };
  if (url.pathname === "/automation" && method === "POST") return saveRule(session.organizationId, record);
  if (url.pathname === "/automation/test" && method === "POST") return testRule(session.organizationId, record);
  return failure("NOT_FOUND", "That automation page was not found.", { path: ["Unknown path"] });
}

export function suppressForBooking(booking: Booking) {
  for (const row of db.executions) {
    if (row.organizationId === booking.organizationId && row.bookingId === booking.id && row.status === "scheduled") {
      row.status = "suppressed";
      row.summary = "Reminder suppressed because the booking was cancelled";
    }
  }
  saveMockRecords();
}

export function runEvent(booking: Booking, event: (typeof RULE_EVENTS)[number]) {
  const rules = db.automationRules.filter((item) => item.organizationId === booking.organizationId && item.event === event);
  for (const rule of rules) {
    if (rule.status !== "enabled") {
      writeExecution(rule, booking.id, "skipped", "Rule is paused.");
      continue;
    }
    const recent = db.executions.filter((item) => item.ruleId === rule.id && item.status === "sent" && Date.now() - Date.parse(item.at) < HOUR).length;
    if (recent >= LIMIT) {
      writeExecution(rule, booking.id, "skipped", "Rate limit reached.");
      continue;
    }
    writeExecution(rule, booking.id, rule.delayHours > 0 ? "scheduled" : "sent", rule.delayHours > 0 ? "Reminder waiting" : "Sent");
  }
  saveMockRecords();
}

function present(organizationId: string) {
  return {
    rules: db.automationRules.filter((item) => item.organizationId === organizationId),
    executions: db.executions.filter((item) => item.organizationId === organizationId),
    templates: db.messageTemplates.filter((item) => item.organizationId === organizationId).map((item) => item.event),
    clients: db.clients.filter((item) => item.organizationId === organizationId && !item.archived).slice(0, 8).map((item) => ({ id: item.id, name: item.displayName })),
    events: RULE_EVENTS,
  };
}

function saveRule(organizationId: string, record: Record<string, unknown>) {
  const event = String(record.event ?? "");
  if (!(RULE_EVENTS as readonly string[]).includes(event)) {
    return failure("VALIDATION", "Choose an event the studio can send.", { event: ["unknown"] });
  }
  const current = db.automationRules.find((item) => item.id === record.id && item.organizationId === organizationId);
  const status = record.status === "enabled" || record.status === "paused" || record.status === "draft" ? record.status : "draft";
  const next = automationRuleSchema.parse({
    id: current?.id ?? `rule_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    name: String(record.name || current?.name || "Automation"),
    event,
    conditions: String(record.conditions ?? ""),
    delayHours: Number(record.delayHours ?? 0),
    templateEvent: String(record.templateEvent || "reminder"),
    channel: record.channel === "in-app" ? "in-app" : "email",
    stopCondition: String(record.stopCondition || "booking-cancelled"),
    status,
    marketing: record.marketing === true || event === "booking-completed",
  });
  if (current) {
    db.automationRules[db.automationRules.findIndex((item) => item.id === current.id)] = next;
  } else {
    db.automationRules.push(next);
  }
  if (status === "enabled" || status === "paused") {
    recordAudit({ tenantId: organizationId, action: "settings", reason: status === "enabled" ? "Automation enabled" : "Automation paused", before: current?.status ?? "draft", after: status });
  }
  saveMockRecords();
  return { data: next };
}

function testRule(organizationId: string, record: Record<string, unknown>) {
  const rule = db.automationRules.find((item) => item.id === record.id && item.organizationId === organizationId);
  if (!rule) return failure("NOT_FOUND", "That rule was not found.", { id: ["Unknown id"] });
  if (rule.status === "paused") return failure("VALIDATION", "This rule is paused.", { status: ["paused"] });
  const client = db.clients.find((item) => item.id === record.clientId && item.organizationId === organizationId);
  if (rule.marketing && (!client || !(client.consents.marketing && client.consents.marketingConsent))) {
    return failure("VALIDATION", "Outreach consent is required.", { clientId: ["consent"] });
  }
  const result = deliverMail({
    organizationId,
    to: client?.contact.email ?? "studio@example.com",
    kind: "invoice",
    href: "/marketing",
    event: rule.templateEvent,
    transactional: !rule.marketing,
    clientId: client?.id,
  });
  writeExecution(rule, "", result.sent ? "sent" : "skipped", result.sent ? "Test sent" : result.reason);
  saveMockRecords();
  return { data: { sent: result.sent, body: result.body } };
}

function writeExecution(rule: AutomationRule, bookingId: string, status: "scheduled" | "sent" | "suppressed" | "skipped", summary: string) {
  db.executions.push(executionSchema.parse({
    id: `exe_${crypto.randomUUID().slice(0, 8)}`,
    organizationId: rule.organizationId,
    ruleId: rule.id,
    bookingId,
    status,
    summary,
    at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
  }));
}
