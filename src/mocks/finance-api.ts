import { can } from "@/lib/permissions";
import { parseMoneyInput } from "@/lib/money-input";
import { commissionBase, commissionMinor } from "@/lib/commission";
import { denied, failure, personName } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { dayCloseSchema, EXPENSE_CATEGORIES, expenseSchema, policySchema } from "@/schemas/finance-ops";
import { useSessionStore } from "@/stores/session-store";

const VENDOR = "Enter a vendor.";
const AMOUNT = "Enter an amount.";
const CATEGORY = "Choose a category.";
const DATE = "Choose a date.";
const BRANCH = "Choose a branch.";
const REASON = "Enter a reason for the cash difference.";
const CLOSED = "This day is closed.";

function session() {
  return useSessionStore.getState();
}

function withLiveRate<T extends { organizationId: string; artistId: string; status: string; rateBps: number; baseMinor: number; commissionMinor: number }>(item: T) {
  if (item.status !== "open") {
    return item;
  }
  const member = db.memberships.find((row) => row.organizationId === item.organizationId && row.userId === item.artistId && row.status === "active");
  const rateBps = member?.commissionRateBps ?? item.rateBps;
  return { ...item, rateBps, commissionMinor: commissionMinor(item.baseMinor, rateBps) };
}

function allow(permission: "studio.expenses" | "studio.commissions" | "studio.insurance" | "studio.dayclose") {
  const current = session();
  if (!current.authenticated || !can(current.role, permission)) {
    return denied();
  }
  return current;
}

function money(value: unknown) {
  return parseMoneyInput(typeof value === "string" ? value : "");
}

export function handleExpenses(path: string, method: string, body: unknown) {
  const access = allow("studio.expenses");
  if ("error" in access) {
    return access;
  }
  const id = path.split("/").filter(Boolean)[1] ?? "";
  const org = access.organizationId;
  if (method === "GET" && !id) {
    return { data: { expenses: db.expenses.filter((item) => item.organizationId === org), branches: db.branches.filter((item) => item.organizationId === org).map((item) => ({ id: item.id, name: item.name })), categories: EXPENSE_CATEGORIES } };
  }
  const input = (body ?? {}) as { vendor?: string; amount?: string; category?: string; spentOn?: string; branchId?: string; receiptName?: string; receiptBytes?: number };
  if (!input.vendor?.trim()) return failure("VALIDATION", VENDOR, { vendor: [VENDOR] });
  const amountMinor = money(input.amount);
  if (amountMinor === null || amountMinor <= 0) return failure("VALIDATION", AMOUNT, { amount: [AMOUNT] });
  if (!EXPENSE_CATEGORIES.includes(input.category as (typeof EXPENSE_CATEGORIES)[number])) return failure("VALIDATION", CATEGORY, { category: [CATEGORY] });
  if (!input.spentOn) return failure("VALIDATION", DATE, { date: [DATE] });
  if (!db.branches.some((item) => item.id === input.branchId && item.organizationId === org)) return failure("VALIDATION", BRANCH, { branch: [BRANCH] });
  const next = expenseSchema.parse({
    id: id || `exp_${org}_${db.expenses.length + 1}`,
    organizationId: org,
    branchId: input.branchId,
    category: input.category,
    vendor: input.vendor.trim(),
    amountMinor,
    spentOn: input.spentOn,
    receiptName: input.receiptName?.trim() ?? "",
    receiptBytes: input.receiptBytes ?? 0,
  });
  const index = db.expenses.findIndex((item) => item.id === next.id && item.organizationId === org);
  if (id && index < 0) return failure("NOT_FOUND", "That expense was not found.", { id: ["Unknown id"] });
  if (index >= 0) db.expenses[index] = next;
  else db.expenses.push(next);
  saveMockRecords();
  return { data: next };
}

export function handleCommissions(path: string, method: string) {
  const access = allow("studio.commissions");
  if ("error" in access) return access;
  const parts = path.split("/").filter(Boolean);
  const id = parts[1] ?? "";
  const org = access.organizationId;
  if (method === "POST" && parts[2] === "approve") {
    if (!can(access.role, "studio.commissions.approve")) return denied();
    const row = db.commissionStatements.find((item) => item.id === id && item.organizationId === org);
    if (!row || row.status === "approved") return failure("VALIDATION", "This statement is locked.", { status: ["Approved"] });
    const baseMinor = commissionBase(db.bookings, db.payments, row.artistId, row.period);
    row.baseMinor = baseMinor;
    row.commissionMinor = commissionMinor(baseMinor, row.rateBps);
    row.status = "approved";
    saveMockRecords();
    return { data: row };
  }
  if (method === "POST" && parts[2] === "paid") {
    if (!can(access.role, "studio.commissions.approve")) return denied();
    const row = db.commissionStatements.find((item) => item.id === id && item.organizationId === org);
    if (!row || row.status !== "approved") return failure("VALIDATION", "Approve the statement before marking it paid.", { status: ["Open"] });
    row.paidOn = new Date().toISOString().slice(0, 10);
    saveMockRecords();
    return { data: row };
  }
  const rows = db.commissionStatements.filter((item) => item.organizationId === org && (access.role !== "artist" || item.artistId === access.userId));
  return { data: { statements: rows.map((item) => ({ ...withLiveRate(item), artistName: personName(item.artistId) })), canApprove: can(access.role, "studio.commissions.approve") } };
}

export function handleInsurance(path: string, method: string, body: unknown) {
  const access = allow("studio.insurance");
  if ("error" in access) return access;
  const parts = path.split("/").filter(Boolean);
  const id = parts[1] ?? "";
  const org = access.organizationId;
  const today = new Date().toISOString().slice(0, 10);
  if (method === "POST" && id && parts[2] !== "claims") {
    const input = (body ?? {}) as { carrier?: string; policyNumber?: string; coverage?: string; startsOn?: string; expiresOn?: string; documentName?: string };
    const policy = db.policies.find((item) => item.id === id && item.organizationId === org);
    if (!policy) return failure("NOT_FOUND", "That policy was not found.", { id: ["Unknown id"] });
    if (!input.carrier?.trim() || !input.coverage?.trim() || !input.startsOn || !input.expiresOn) {
      return failure("VALIDATION", "Enter the carrier, coverage, and dates.", { policy: ["Complete the policy."] });
    }
    Object.assign(policy, policySchema.parse({ ...policy, ...input, carrier: input.carrier.trim(), coverage: input.coverage.trim(), documentName: input.documentName?.trim() ?? "" }));
    saveMockRecords();
    return { data: policy };
  }
  const policies = db.policies.filter((item) => item.organizationId === org);
  return {
    data: {
      policies,
      claims: db.claims.filter((item) => item.organizationId === org),
      reminders: policies.filter((item) => item.expiresOn >= today && item.expiresOn <= new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + 60)).toISOString().slice(0, 10)),
    },
  };
}

export function cashExpected(organizationId: string, branchId: string, day: string) {
  return db.payments.reduce((sum, item) => {
    if (item.organizationId !== organizationId || item.branchId !== branchId || item.createdOn !== day || item.tender !== "cash") return sum;
    if (item.status !== "verified" && item.status !== "partially_refunded") return sum;
    return sum + item.amountMinor - item.refundedMinor;
  }, 0);
}

export function handleDayClose(path: string, method: string, body: unknown) {
  const access = allow("studio.dayclose");
  if ("error" in access) return access;
  const url = new URL(path, "http://mock.local");
  const org = access.organizationId;
  const branchId = url.searchParams.get("branch") || (body as { branchId?: string })?.branchId || db.branches.find((item) => item.organizationId === org)?.id || "";
  const day = url.searchParams.get("day") || (body as { day?: string })?.day || new Date().toISOString().slice(0, 10);
  const existing = db.dayCloses.find((item) => item.organizationId === org && item.branchId === branchId && item.day === day);
  const expectedMinor = cashExpected(org, branchId, day);
  if (method === "POST") {
    if (existing?.closed) return failure("VALIDATION", CLOSED, { day: [CLOSED] });
    const input = (body ?? {}) as { counted?: string; reason?: string };
    const countedMinor = money(input.counted);
    if (countedMinor === null) return failure("VALIDATION", AMOUNT, { counted: [AMOUNT] });
    if (countedMinor !== expectedMinor && !input.reason?.trim()) return failure("VALIDATION", REASON, { reason: [REASON] });
    const row = dayCloseSchema.parse({ id: existing?.id || `cls_${org}_${db.dayCloses.length + 1}`, organizationId: org, branchId, day, expectedMinor, countedMinor, reason: input.reason?.trim() ?? "", closed: true });
    if (existing) Object.assign(existing, row);
    else db.dayCloses.push(row);
    saveMockRecords();
    return { data: { ...row, branches: branchChoices(org) } };
  }
  return { data: { branchId, day, expectedMinor, countedMinor: existing?.countedMinor ?? 0, reason: existing?.reason ?? "", closed: existing?.closed ?? false, branches: branchChoices(org) } };
}

function branchChoices(organizationId: string) {
  return db.branches.filter((item) => item.organizationId === organizationId).map((item) => ({ id: item.id, name: item.name }));
}
