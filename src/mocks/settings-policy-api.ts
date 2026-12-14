import { recordAudit } from "@/mocks/audit-log";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { settingsGate } from "@/mocks/settings-gate";
import type { RoleId } from "@/lib/constants/roles";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

export function handlePolicySettings(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  const record = typeof body === "object" && body ? body as Record<string, unknown> : {};
  if (url.pathname === "/settings/policies") {
    const session = settingsGate("studio.identity");
    if ("error" in session) return session;
    return method === "POST" ? savePolicies(session.organizationId, record) : { data: presentPolicies(session.organizationId, session.role) };
  }
  if (url.pathname === "/settings/privacy" && method === "POST") {
    const session = settingsGate("studio.identity");
    if ("error" in session) return session;
    return privacyAction(session.organizationId, session.role, record);
  }
  if (url.pathname === "/settings/receipts") {
    const session = paymentGate();
    if ("error" in session) return session;
    return method === "POST" ? saveReceipt(session.organizationId, record) : { data: presentReceipt(session.organizationId) };
  }
  if (url.pathname === "/settings/integrations") {
    const session = settingsGate("studio.identity");
    if ("error" in session) return session;
    return method === "POST" ? saveIntegration(session.organizationId, record) : { data: presentIntegrations(session.organizationId) };
  }
  return failure("NOT_FOUND", "That settings page was not found.", { path: ["Unknown path"] });
}

function paymentGate() {
  const session = useSessionStore.getState();
  if (!session.authenticated || !session.organizationId) return denied();
  if (!can(session.role, "studio.taxes.configure", session.organizationId) && !can(session.role, "studio.stripe.connect", session.organizationId)) return denied();
  return session;
}

function prefs(organizationId: string) {
  return db.studioPrefs.find((item) => item.organizationId === organizationId);
}

function presentPolicies(organizationId: string, role: RoleId) {
  const org = db.organizations.find((item) => item.id === organizationId);
  const pref = prefs(organizationId);
  return {
    noticeHours: org?.cancellationPolicy.noticeHours ?? 48,
    feeMinor: org?.cancellationPolicy.feeMinor ?? 0,
    keepDeposit: pref?.keepDeposit !== false,
    dualControl: org?.dualControlBankVerification ?? false,
    paymentRetentionMonths: pref?.paymentRetentionMonths ?? 84,
    forms: db.formTemplates.filter((item) => item.organizationId === organizationId).map((item) => ({ id: item.id, name: item.name, required: pref?.requiredTemplateIds.includes(item.id) ?? false })),
    requests: db.dataRequests.filter((item) => item.tenantId === organizationId),
    canExport: can(role, "studio.clients.export", organizationId),
  };
}

function savePolicies(organizationId: string, record: Record<string, unknown>) {
  const org = db.organizations.find((item) => item.id === organizationId);
  const pref = prefs(organizationId);
  if (!org || !pref) return failure("NOT_FOUND", "That studio was not found.", { id: ["Unknown id"] });
  const before = String(org.cancellationPolicy.noticeHours);
  const previousDual = org.dualControlBankVerification;
  org.cancellationPolicy = { noticeHours: Number(record.noticeHours ?? before), feeMinor: Number(record.feeMinor ?? org.cancellationPolicy.feeMinor) };
  org.dualControlBankVerification = record.dualControl === true;
  pref.keepDeposit = record.keepDeposit !== false;
  pref.paymentRetentionMonths = Number(record.paymentRetentionMonths ?? pref.paymentRetentionMonths);
  pref.requiredTemplateIds = Array.isArray(record.requiredTemplateIds) ? record.requiredTemplateIds.filter((item): item is string => typeof item === "string") : pref.requiredTemplateIds;
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Cancellation policy saved", before, after: String(org.cancellationPolicy.noticeHours) });
  if (previousDual !== org.dualControlBankVerification) {
    recordAudit({ tenantId: organizationId, action: "settings", reason: "Dual-control updated", before: String(previousDual), after: String(org.dualControlBankVerification) });
  }
  saveMockRecords();
  return { data: { noticeHours: org.cancellationPolicy.noticeHours } };
}

function privacyAction(organizationId: string, role: RoleId, record: Record<string, unknown>) {
  const request = db.dataRequests.find((item) => item.id === record.id && item.tenantId === organizationId);
  if (!request) return failure("NOT_FOUND", "That request was not found.", { id: ["Unknown id"] });
  if (record.intent === "export") {
    if (!can(role, "studio.clients.export", organizationId)) return denied();
    request.status = "completed";
    recordAudit({ tenantId: organizationId, action: "settings", reason: "Privacy export completed", before: request.subject, after: "export" });
    saveMockRecords();
    return { data: { status: "completed", export: { subject: request.subject } } };
  }
  if (request.legalHold) {
    return failure("VALIDATION", "Legal hold blocks deletion.", { status: ["hold"] });
  }
  const invoices = db.invoices.filter((item) => item.organizationId === organizationId && item.clientId === request.clientId);
  const payments = db.payments.filter((item) => invoices.some((invoice) => invoice.id === item.invoiceId)).length;
  const client = db.clients.find((item) => item.id === request.clientId);
  const previousName = client?.displayName ?? request.subject;
  if (client) client.displayName = "Removed client";
  request.status = "completed";
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Privacy delete completed", before: previousName, after: `payments kept ${payments}` });
  saveMockRecords();
  return { data: { status: "completed", payments, invoices: invoices.length, reason: `Financial records stay for ${prefs(organizationId)?.paymentRetentionMonths ?? 84} months.` } };
}

function presentReceipt(organizationId: string) {
  const pref = prefs(organizationId);
  return { header: pref?.receiptHeader ?? "", footer: pref?.receiptFooter ?? "", defaultDepositPercent: pref?.defaultDepositPercent ?? 0 };
}

function saveReceipt(organizationId: string, record: Record<string, unknown>) {
  const pref = prefs(organizationId);
  if (!pref) return failure("NOT_FOUND", "That studio was not found.", { id: ["Unknown id"] });
  pref.receiptHeader = String(record.header ?? pref.receiptHeader);
  pref.receiptFooter = String(record.footer ?? pref.receiptFooter);
  pref.defaultDepositPercent = Number(record.defaultDepositPercent ?? pref.defaultDepositPercent);
  recordAudit({ tenantId: organizationId, action: "settings", reason: "Receipt settings saved", before: "", after: pref.receiptHeader });
  saveMockRecords();
  return { data: presentReceipt(organizationId) };
}

function presentIntegrations(organizationId: string) {
  return {
    integrations: db.integrations.filter((item) => item.organizationId === organizationId),
    keys: db.apiKeys.filter((item) => item.organizationId === organizationId).map((item) => ({ id: item.id, name: item.name, prefix: item.prefix, scopes: item.scopes, revoked: item.revoked })),
    hooks: db.hookEndpoints.filter((item) => item.organizationId === organizationId),
    note: "Incoming webhooks must include a signature.",
  };
}

function saveIntegration(organizationId: string, record: Record<string, unknown>) {
  if (record.intent === "connect") {
    const row = db.integrations.find((item) => item.id === record.id && item.organizationId === organizationId);
    if (!row) return failure("NOT_FOUND", "That integration was not found.", { id: ["Unknown id"] });
    row.connected = record.connected === true;
    saveMockRecords();
    return { data: presentIntegrations(organizationId) };
  }
  if (record.intent === "key") {
    const secret = `ink_live_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    const prefix = secret.slice(0, 12);
    db.apiKeys.push({ id: `key_${crypto.randomUUID().slice(0, 8)}`, organizationId, name: String(record.name || "API key"), prefix, scopes: ["bookings.read"], revoked: false });
    recordAudit({ tenantId: organizationId, action: "settings", reason: "API key created", before: "", after: prefix });
    saveMockRecords();
    return { data: { secret, prefix } };
  }
  if (record.intent === "revoke") {
    const row = db.apiKeys.find((item) => item.id === record.id && item.organizationId === organizationId);
    if (!row) return failure("NOT_FOUND", "That key was not found.", { id: ["Unknown id"] });
    row.revoked = true;
    saveMockRecords();
    return { data: presentIntegrations(organizationId) };
  }
  if (record.intent === "retry") {
    const row = db.hookEndpoints.find((item) => item.id === record.id && item.organizationId === organizationId);
    if (!row) return failure("NOT_FOUND", "That endpoint was not found.", { id: ["Unknown id"] });
    row.attempts += 1;
    row.status = "delivered";
    saveMockRecords();
    return { data: presentIntegrations(organizationId) };
  }
  return failure("VALIDATION", "Choose an action.", { intent: ["required"] });
}
