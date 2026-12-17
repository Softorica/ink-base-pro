import { recordAudit } from "@/mocks/audit-log";
import { failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { deliverMail, FALLBACK_FROM, renderTemplate, senderFor } from "@/mocks/notify";
import { settingsGate } from "@/mocks/settings-gate";
import { messageTemplateSchema, TEMPLATE_EVENTS } from "@/schemas/studio-settings";

const MARKETING = new Set(["aftercare"]);

export function handleNotify(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  const record = typeof body === "object" && body ? body as Record<string, unknown> : {};
  if (url.pathname === "/settings/notifications") {
    const session = settingsGate("studio.notifications");
    if ("error" in session) return session;
    return method === "POST" ? saveTemplate(session.organizationId, record) : { data: presentTemplates(session.organizationId) };
  }
  if (url.pathname === "/settings/notifications/test" && method === "POST") {
    const session = settingsGate("studio.notifications");
    if ("error" in session) return session;
    return sendTest(session.organizationId, record);
  }
  if (url.pathname === "/settings/domain") {
    const session = settingsGate("studio.identity");
    if ("error" in session) return session;
    return method === "POST" ? saveDomain(session.organizationId, record) : { data: presentDomain(session.organizationId) };
  }
  if (url.pathname === "/settings/domain/test" && method === "POST") {
    const session = settingsGate("studio.identity");
    if ("error" in session) return session;
    return sendDomainTest(session.organizationId, record.bounce === true);
  }
  return failure("NOT_FOUND", "That settings page was not found.", { path: ["Unknown path"] });
}

function presentTemplates(organizationId: string) {
  const studio = db.organizations.find((item) => item.id === organizationId);
  return {
    templates: db.messageTemplates.filter((item) => item.organizationId === organizationId),
    deliveries: db.deliveries.filter((item) => item.organizationId === organizationId),
    clients: db.clients.filter((item) => item.organizationId === organizationId && !item.archived).slice(0, 12).map((item) => ({ id: item.id, name: item.displayName, email: item.contact.email })),
    preview: renderTemplate(organizationId, "booking-confirmed", { "studio.name": studio?.displayName ?? "", "client.first_name": "Alex" }),
    notificationsEnabled: db.studioPrefs.find((item) => item.organizationId === organizationId)?.notificationsEnabled ?? false,
  };
}

function saveTemplate(organizationId: string, record: Record<string, unknown>) {
  const event = String(record.event ?? "");
  if (!(TEMPLATE_EVENTS as readonly string[]).includes(event)) {
    return failure("VALIDATION", "Choose an event.", { event: ["required"] });
  }
  const current = db.messageTemplates.find((item) => item.organizationId === organizationId && item.event === event);
  const next = messageTemplateSchema.parse({
    id: current?.id ?? `tpl_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    event,
    subject: String(record.subject ?? current?.subject ?? event),
    body: String(record.body ?? current?.body ?? ""),
    version: (current?.version ?? 0) + (record.publish === true ? 1 : 0),
    status: record.publish === true ? "published" : "draft",
    emailOn: record.emailOn !== false,
    inAppOn: record.inAppOn !== false,
    transactional: !MARKETING.has(event),
  });
  if (current) {
    const index = db.messageTemplates.findIndex((item) => item.id === current.id);
    db.messageTemplates[index] = next;
  } else {
    db.messageTemplates.push(next);
  }
  const pref = db.studioPrefs.find((item) => item.organizationId === organizationId);
  if (pref && record.enableNotifications === true) {
    pref.notificationsEnabled = true;
  }
  recordAudit({ tenantId: organizationId, action: "settings", reason: record.publish === true ? "Template published" : "Template saved", before: String(current?.version ?? 0), after: next.body });
  saveMockRecords();
  return { data: next };
}

function sendTest(organizationId: string, record: Record<string, unknown>) {
  const event = String(record.event ?? "booking-confirmed");
  const client = db.clients.find((item) => item.id === record.clientId && item.organizationId === organizationId);
  const to = client?.contact.email ?? "owner@example.com";
  const result = deliverMail({
    organizationId,
    to,
    kind: "invoice",
    href: "/settings/notifications",
    event,
    transactional: !MARKETING.has(event),
    clientId: client?.id,
  });
  if (!result.sent) {
    return failure("VALIDATION", result.reason, { clientId: ["opt-out"] });
  }
  return { data: result };
}

function presentDomain(organizationId: string) {
  const domain = db.mailDomains.find((item) => item.organizationId === organizationId);
  const name = domain?.domain || "example.com";
  return {
    domain: domain?.domain ?? "",
    fromAddress: domain?.fromAddress ?? "",
    replyTo: domain?.replyTo ?? "",
    status: domain?.status ?? "unverified",
    fallback: FALLBACK_FROM,
    sender: senderFor(organizationId),
    spf: `v=spf1 include:mail.inkbase.example ~all`,
    dkim: `${name} TXT k=rsa; p=mock`,
    cname: `em.${name} CNAME mail.inkbase.example`,
  };
}

function saveDomain(organizationId: string, record: Record<string, unknown>) {
  const row = db.mailDomains.find((item) => item.organizationId === organizationId);
  if (!row) {
    return failure("NOT_FOUND", "That domain was not found.", { id: ["Unknown id"] });
  }
  const before = row.status;
  row.domain = String(record.domain ?? row.domain);
  row.fromAddress = String(record.fromAddress ?? row.fromAddress);
  row.replyTo = String(record.replyTo ?? row.replyTo);
  const status = String(record.status ?? row.status);
  if (status === "unverified" || status === "dns" || status === "spf" || status === "dkim" || status === "verified") {
    row.status = status;
  }
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Email domain saved", before, after: row.status });
  saveMockRecords();
  return { data: presentDomain(organizationId) };
}

function sendDomainTest(organizationId: string, bounce: boolean) {
  const sessionMail = db.users.find((item) => item.id === db.memberships.find((member) => member.organizationId === organizationId && member.role === "owner")?.userId)?.email ?? "owner@example.com";
  const result = deliverMail({ organizationId, to: sessionMail, kind: "invoice", href: "/settings/domain", event: "booking-confirmed", transactional: true, bounce });
  return { data: { from: result.from, bounced: bounce } };
}
