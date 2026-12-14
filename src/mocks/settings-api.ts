import { z } from "zod";

import { recordAudit } from "@/mocks/audit-log";
import { failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { createBranch, listBranches, updateBranch } from "@/mocks/settings-branch-api";
import { handleNotify } from "@/mocks/settings-notify-api";
import { handlePolicySettings } from "@/mocks/settings-policy-api";
import { settingsGate, zodIssues } from "@/mocks/settings-gate";
import { identitySchema } from "@/schemas/onboarding";

function organization() {
  const session = settingsGate("studio.identity");
  if ("error" in session) {
    return session;
  }
  const row = db.organizations.find((item) => item.id === session.organizationId);
  return row ? { session, row } : failure("NOT_FOUND", "That studio was not found.", { id: ["Unknown id"] });
}

function identityOf(row: (typeof db.organizations)[number]) {
  return {
    displayName: row.displayName,
    legalName: row.legalName,
    email: row.email,
    phone: row.phone,
    website: row.website,
    line1: row.line1,
    city: row.city,
    region: row.region,
    postalCode: row.postalCode,
    timezone: row.timezone,
    logoName: row.logoName,
  };
}

export function handleSettings(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  if (url.pathname === "/settings/locale" && method === "POST") {
    return saveLocale(body);
  }
  if (url.pathname === "/settings/identity") {
    return method === "POST" ? saveIdentity(body) : readIdentity();
  }
  if (url.pathname === "/settings/branches" && method === "GET") {
    return listBranches();
  }
  if (url.pathname === "/settings/branches" && method === "POST") {
    return createBranch(body);
  }
  const match = url.pathname.match(/^\/settings\/branches\/([^/]+)$/);
  if (match && method === "POST") {
    return updateBranch(match[1] ?? "", body);
  }
  if (url.pathname.startsWith("/settings/notifications") || url.pathname.startsWith("/settings/domain")) {
    return handleNotify(path, method, body);
  }
  if (url.pathname.startsWith("/settings/policies") || url.pathname.startsWith("/settings/privacy") || url.pathname.startsWith("/settings/receipts") || url.pathname.startsWith("/settings/integrations")) {
    return handlePolicySettings(path, method, body);
  }
  return failure("NOT_FOUND", "That settings page was not found.", { path: ["Unknown path"] });
}

function readIdentity() {
  const opened = organization();
  if ("error" in opened) {
    return opened;
  }
  return { data: identityOf(opened.row) };
}

function saveIdentity(body: unknown) {
  const opened = organization();
  if ("error" in opened) {
    return opened;
  }
  const parsed = identitySchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the business identity.", zodIssues(parsed.error));
  }
  const before = opened.row.displayName;
  const legalName = parsed.data.legalName || parsed.data.displayName;
  Object.assign(opened.row, parsed.data, { legalName });
  recordAudit({
    tenantId: opened.row.id,
    action: "settings",
    reason: "Business identity saved",
    before,
    after: opened.row.displayName,
  });
  saveMockRecords();
  return { data: identityOf(opened.row) };
}

function saveLocale(body: unknown) {
  const session = settingsGate("studio.settings");
  if ("error" in session) {
    return session;
  }
  const locale = z.object({ locale: z.literal("en") }).safeParse(body);
  if (!locale.success) {
    return failure("VALIDATION", "Choose a language the app already has.", { locale: ["en"] });
  }
  const row = db.organizations.find((item) => item.id === session.organizationId);
  if (!row) {
    return failure("NOT_FOUND", "That studio was not found.", { id: ["Unknown id"] });
  }
  const before = row.locale;
  row.locale = locale.data.locale;
  recordAudit({ tenantId: row.id, action: "settings", reason: "Language preference saved", before, after: row.locale });
  saveMockRecords();
  return { data: { locale: row.locale } };
}
