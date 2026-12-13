import { can } from "@/lib/permissions";
import { recordAudit } from "@/mocks/audit-log";
import { denied, failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { connectRequestSchema } from "@/schemas/connect";
import { getMockScenario } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

const REMEDIATE = "/connect/hosted?remediate=1";

function gate() {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.stripe.connect")) {
    return denied();
  }
  return session;
}

function accountFor(organizationId: string) {
  return db.connectAccounts.find((item) => item.organizationId === organizationId) ?? null;
}

function syncOrganization(organizationId: string, enabled: boolean) {
  const organization = db.organizations.find((item) => item.id === organizationId);
  if (organization) {
    organization.connectStatus = enabled ? "enabled" : "not_connected";
  }
}

function present(organizationId: string) {
  const organization = db.organizations.find((item) => item.id === organizationId);
  const account = accountFor(organizationId);
  const status = account?.status ?? "not_started";
  const needsLink = status === "requirements_pending" || status === "rejected" || status === "suspended" || status === "disconnected";
  return {
    legalName: organization?.legalName ?? "",
    displayName: organization?.displayName ?? "",
    accountId: account?.accountId ?? "",
    status,
    chargesEnabled: account?.chargesEnabled ?? false,
    payoutsEnabled: account?.payoutsEnabled ?? false,
    remediationUrl: needsLink ? REMEDIATE : "",
    remediationMessage: account?.remediationMessage ?? "",
    queued: db.connectRequests.some((item) => item.organizationId === organizationId && item.status === "queued"),
    settings: db.paymentSettings.find((item) => item.organizationId === organizationId) ?? null,
  };
}

export function listConnectRequests() {
  return db.connectRequests;
}

export function handleConnect(path: string, method: string, body: unknown) {
  const session = gate();
  if ("error" in session) {
    return session;
  }
  const action = new URL(path, "http://mock.local").pathname.split("/").filter(Boolean)[1] ?? "";
  if (method === "GET" && action === "settings") {
    return { data: present(session.organizationId).settings };
  }
  if (method === "POST" && action === "settings") {
    return saveSettings(session.organizationId, body);
  }
  if (method === "GET") {
    return { data: present(session.organizationId) };
  }
  if (method === "POST" && action === "request") {
    return requestConnection(session.organizationId);
  }
  if (method === "POST" && action === "provider") {
    return providerEvent(session.organizationId, body);
  }
  return failure("NOT_FOUND", "That Connect action was not found.", { id: ["Unknown id"] });
}

function requestConnection(organizationId: string) {
  const existing = db.connectRequests.find((item) => item.organizationId === organizationId);
  if (!existing) {
    const account = accountFor(organizationId);
    db.connectRequests.push(connectRequestSchema.parse({
      id: `creq_${db.connectRequests.length + 1}`,
      organizationId,
      accountId: account?.accountId ?? "",
      createdAt: stamp(),
    }));
    saveMockRecords();
  }
  return { data: present(organizationId) };
}

function providerEvent(organizationId: string, body: unknown) {
  const kind = body && typeof body === "object" && "action" in body ? String(body.action) : "refresh";
  const account = accountFor(organizationId);
  if (!account) {
    return failure("VALIDATION", "Request a connection before refreshing status.", { connect: ["Request a connection before refreshing status."] });
  }
  if (kind === "disconnect") {
    account.status = "disconnected";
    account.chargesEnabled = false;
    account.payoutsEnabled = false;
    syncOrganization(organizationId, false);
    saveMockRecords();
    return { data: present(organizationId) };
  }
  const scenario = getMockScenario();
  if (scenario === "slow") {
    account.status = "pending";
    account.chargesEnabled = false;
    account.payoutsEnabled = false;
  } else if (scenario === "error") {
    account.status = "requirements_pending";
    account.chargesEnabled = false;
    account.payoutsEnabled = false;
  } else {
    account.status = "enabled";
    account.accountId = account.accountId || `acct_${organizationId.replace("org_", "")}`;
    account.chargesEnabled = true;
    account.payoutsEnabled = true;
  }
  syncOrganization(organizationId, account.status === "enabled");
  recordAudit({ tenantId: organizationId, action: "connect-status", reason: "Connect status changed", before: kind, after: account.status });
  saveMockRecords();
  return { data: present(organizationId) };
}

function saveSettings(organizationId: string, body: unknown) {
  const row = db.paymentSettings.find((item) => item.organizationId === organizationId);
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  if (!row) {
    return failure("NOT_FOUND", "Payment settings were not found.", { id: ["Unknown id"] });
  }
  const bank = Boolean(record.bank);
  const bankInstructions = String(record.bankInstructions ?? "").trim();
  if (bank && !bankInstructions) {
    return failure("VALIDATION", "Enter the bank transfer instructions.", { bank: ["Enter the bank transfer instructions."] });
  }
  row.cash = Boolean(record.cash);
  row.bank = bank;
  row.card = Boolean(record.card);
  row.bankInstructions = bankInstructions;
  saveMockRecords();
  return { data: row };
}
