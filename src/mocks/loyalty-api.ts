import { can } from "@/lib/permissions";
import { parseMoneyInput } from "@/lib/money-input";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { clientName } from "@/mocks/session-present";
import type { Payment } from "@/schemas/payments";
import { useSessionStore } from "@/stores/session-store";

const BALANCE = "Not enough balance.";
const EXPIRED = "This promotional credit has expired.";
const CHANGED = "This balance changed. Refresh and try again.";
const MISSING = "That code was not found.";
const AMOUNT = "Enter an amount.";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function gate() {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.loyalty")) {
    return denied();
  }
  return session;
}

function text(body: unknown, key: string) {
  return body && typeof body === "object" && key in body ? String((body as Record<string, unknown>)[key] ?? "").trim() : "";
}

type Credit = { balanceMinor: number; version: number; expiresOn?: string };

function take(row: Credit, amount: number, version: number | null) {
  if (row.expiresOn && row.expiresOn < today()) {
    return failure("VALIDATION", EXPIRED, { code: [EXPIRED] });
  }
  if (amount > row.balanceMinor) {
    return failure("VALIDATION", BALANCE, { amount: [BALANCE] });
  }
  if (version !== null && version !== row.version) {
    return failure("VALIDATION", CHANGED, { version: [CHANGED] });
  }
  row.balanceMinor -= amount;
  row.version += 1;
  return null;
}

export function reserveCredit(organizationId: string, code: string, amountText: string, versionText = "") {
  const amount = parseMoneyInput(amountText);
  if (amount === null || amount <= 0) {
    return failure("VALIDATION", AMOUNT, { amount: [AMOUNT] });
  }
  const version = versionText === "" ? null : Number(versionText);
  const promo = db.promoCredits.find((item) => item.organizationId === organizationId && item.code.toLowerCase() === code.toLowerCase());
  const card = db.giftCards.find((item) => item.organizationId === organizationId && item.code.toLowerCase() === code.toLowerCase());
  const row = promo ?? card;
  if (!row) {
    return failure("VALIDATION", MISSING, { code: [MISSING] });
  }
  const error = take(row, amount, Number.isInteger(version) ? version : null);
  if (error) {
    return error;
  }
  saveMockRecords();
  return { data: { code: row.code, balanceMinor: row.balanceMinor, version: row.version } };
}

export function releaseCredit(organizationId: string, code: string, amountMinor: number) {
  const card = db.giftCards.find((item) => item.organizationId === organizationId && item.code === code);
  const promo = db.promoCredits.find((item) => item.organizationId === organizationId && item.code === code);
  const row = card ?? promo;
  if (!row || amountMinor <= 0) {
    return;
  }
  row.balanceMinor += amountMinor;
  row.version = Math.max(1, row.version - 1);
  saveMockRecords();
}

export function restoreCredit(payment: Pick<Payment, "organizationId" | "tender" | "reference">, amountMinor: number) {
  if (payment.tender !== "gift" || amountMinor <= 0) {
    return;
  }
  const card = db.giftCards.find((item) => item.organizationId === payment.organizationId && item.code === payment.reference);
  const promo = db.promoCredits.find((item) => item.organizationId === payment.organizationId && item.code === payment.reference);
  const row = card ?? promo;
  if (!row) {
    return;
  }
  row.balanceMinor += amountMinor;
  row.version += 1;
}

export function earnPoints(payment: Payment) {
  const invoice = db.invoices.find((item) => item.id === payment.invoiceId);
  const wallet = db.wallets.find((item) => item.organizationId === payment.organizationId && item.clientId === invoice?.clientId);
  const rule = db.loyaltyRules.find((item) => item.organizationId === payment.organizationId);
  if (!wallet || !rule) {
    return;
  }
  wallet.points += Math.floor(payment.amountMinor / 100) * rule.pointsPerDollar;
  wallet.version += 1;
}

export function handleLoyalty(path: string, method: string, body: unknown) {
  const session = gate();
  if ("error" in session) {
    return session;
  }
  const action = new URL(path, "http://mock.local").pathname.split("/").filter(Boolean)[1] ?? "";
  if (method === "GET") {
    return { data: view(session.organizationId) };
  }
  if (method === "POST" && action === "rules") {
    return saveRules(session.organizationId, body);
  }
  if (method === "POST" && action === "redeem") {
    return reserveCredit(session.organizationId, text(body, "code"), text(body, "amount"), text(body, "version"));
  }
  if (method === "POST" && action === "issue") {
    return issueCard(session.organizationId, body);
  }
  return failure("NOT_FOUND", "That loyalty action was not found.", { id: ["Unknown id"] });
}

function view(organizationId: string) {
  const cards = db.giftCards.filter((item) => item.organizationId === organizationId);
  return {
    rules: db.loyaltyRules.find((item) => item.organizationId === organizationId) ?? null,
    wallets: db.wallets.filter((item) => item.organizationId === organizationId).map((item) => ({ ...item, clientName: clientName(item.clientId) })),
    cards,
    credits: db.promoCredits.filter((item) => item.organizationId === organizationId),
    promotions: db.promotions.filter((item) => item.organizationId === organizationId),
    liabilityMinor: cards.reduce((sum, item) => sum + item.balanceMinor, 0),
  };
}

function saveRules(organizationId: string, body: unknown) {
  const rule = db.loyaltyRules.find((item) => item.organizationId === organizationId);
  const points = Number(text(body, "pointsPerDollar"));
  const cents = Number(text(body, "centsPerPoint"));
  if (!rule || !Number.isInteger(points) || points < 0 || !Number.isInteger(cents) || cents < 0) {
    return failure("VALIDATION", "Enter the earn and redeem rates.", { rules: ["Enter the earn and redeem rates."] });
  }
  rule.pointsPerDollar = points;
  rule.centsPerPoint = cents;
  saveMockRecords();
  return { data: rule };
}

function issueCard(organizationId: string, body: unknown) {
  const code = text(body, "code");
  const amount = parseMoneyInput(text(body, "amount"));
  if (!code || amount === null || amount <= 0) {
    return failure("VALIDATION", "Enter a code and an amount.", { code: ["Enter a code and an amount."] });
  }
  if (db.giftCards.some((item) => item.organizationId === organizationId && item.code.toLowerCase() === code.toLowerCase())) {
    return failure("VALIDATION", "That code is already issued.", { code: ["That code is already issued."] });
  }
  const card = { id: `gc_${db.giftCards.length + 1}`, organizationId, code, balanceMinor: amount, version: 1, clientId: "" };
  db.giftCards.push(card);
  saveMockRecords();
  return { data: card };
}
