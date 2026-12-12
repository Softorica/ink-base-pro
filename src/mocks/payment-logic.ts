import { can } from "@/lib/permissions";
import { dualControlEnabled } from "@/mocks/bank-policy";
import { parseMoneyInput } from "@/lib/money-input";
import { denied, failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { earnPoints, releaseCredit, reserveCredit } from "@/mocks/loyalty-api";
import { cardPaymentsOpen, tenderSettings } from "@/mocks/tender-settings";
import { collectContext, dueFor, presentPayment } from "@/mocks/payment-present";
import { paymentSchema, type Payment } from "@/schemas/payments";
import { getMockScenario } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

const OVER = "Amount is above the remaining balance.";
const DUP = "That bank reference is already used.";
const SHORT = "Cash received is below the amount.";
const CARD = "Card payments need Stripe Connect.";
const AMOUNT = "Enter an amount.";

type Gate = { userId: string; organizationId: string; role: ReturnType<typeof useSessionStore.getState>["role"] };

export function gate(): Gate | { error: ReturnType<typeof denied>["error"] } {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.payments")) {
    return denied();
  }
  return { userId: session.userId, organizationId: session.organizationId, role: session.role };
}

export function owned(id: string, organizationId: string) {
  return db.payments.find((item) => item.id === id && item.organizationId === organizationId) ?? null;
}

function money(value: unknown) {
  return parseMoneyInput(typeof value === "string" ? value : "");
}

function syncBooking(bookingId: string) {
  const booking = db.bookings.find((item) => item.id === bookingId);
  if (!booking || booking.depositAmountCents <= 0) {
    return;
  }
  const paid = db.payments
    .filter((item) => item.bookingId === bookingId && item.status === "verified")
    .reduce((sum, item) => sum + item.amountMinor, 0);
  if (paid >= booking.depositAmountCents) {
    booking.depositStatus = "verified";
  }
}

function postLedger(payment: Payment, actorId: string) {
  if (db.ledger.some((item) => item.paymentId === payment.id && item.memo === "posted")) {
    return;
  }
  earnPoints(payment);
  db.ledger.push({
    id: `led_${payment.id}`,
    organizationId: payment.organizationId,
    paymentId: payment.id,
    at: stamp(),
    actorId,
    amountMinor: payment.amountMinor,
    tender: payment.tender,
    memo: "posted",
  });
}

export function settle(payment: Payment, actorId: string) {
  if (payment.status === "verified") {
    postLedger(payment, actorId);
    syncBooking(payment.bookingId);
  }
  saveMockRecords();
}

function target(organizationId: string, body: { invoiceId?: string; bookingId?: string }) {
  const invoice = db.invoices.find((item) => item.id === body.invoiceId && item.organizationId === organizationId);
  const bookingId = body.bookingId || invoice?.bookingId || "";
  const booking = db.bookings.find((item) => item.id === bookingId && item.organizationId === organizationId);
  return { invoiceId: invoice?.id ?? "", bookingId: booking?.id ?? "" };
}

function start(access: Gate, body: { invoiceId?: string; bookingId?: string; amount?: string }, tender: Payment["tender"], status: Payment["status"], extra: Partial<Payment>) {
  const amountMinor = money(body.amount);
  if (amountMinor === null || amountMinor <= 0) {
    return failure("VALIDATION", AMOUNT, { amount: [AMOUNT] });
  }
  const linked = target(access.organizationId, body);
  if (!linked.invoiceId && !linked.bookingId) {
    return failure("VALIDATION", "Choose an invoice.", { invoice: ["Choose an invoice."] });
  }
  if (amountMinor > dueFor(access.organizationId, linked.invoiceId, linked.bookingId)) {
    return failure("VALIDATION", OVER, { amount: [OVER] });
  }
  const payment = paymentSchema.parse({
    id: `pay_${access.organizationId}_${db.payments.length + 1}`,
    organizationId: access.organizationId,
    invoiceId: linked.invoiceId,
    bookingId: linked.bookingId,
    amountMinor,
    status,
    tender,
    submittedBy: access.userId,
    createdOn: new Date().toISOString().slice(0, 10),
    ...extra,
  });
  db.payments.push(payment);
  settle(payment, access.userId);
  return { data: presentPayment(payment, access.role, access.userId) };
}

export function listPayments() {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const rows = db.payments.filter((item) => item.organizationId === access.organizationId);
  return {
    data: {
      payments: rows.map((item) => presentPayment(item, access.role, access.userId)),
      dualControl: dualControlEnabled(access.organizationId),
    },
  };
}

export function readPayment(id: string) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const payment = owned(id, access.organizationId);
  return payment
    ? { data: presentPayment(payment, access.role, access.userId) }
    : failure("NOT_FOUND", "That payment was not found.", { id: ["Unknown id"] });
}

export function readCollect(invoiceId: string, bookingId: string) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  return { data: collectContext(access.organizationId, invoiceId, bookingId) };
}

export function recordCash(body: { invoiceId?: string; bookingId?: string; amount?: string; cashReceived?: string }) {
  const access = gate();
  if ("error" in access || !can(access.role, "studio.cash.record")) {
    return denied();
  }
  if (!tenderSettings(access.organizationId).cash) {
    return failure("VALIDATION", "Cash is not accepted.", { tender: ["Cash is not accepted."] });
  }
  const received = money(body.cashReceived);
  const amount = money(body.amount);
  if (received === null || amount === null || received < amount) {
    return failure("VALIDATION", SHORT, { cash: [SHORT] });
  }
  return start(access, body, "cash", "verified", { cashReceivedMinor: received });
}

export function recordBank(body: { invoiceId?: string; bookingId?: string; amount?: string; bankName?: string; reference?: string; transferDate?: string; evidence?: string }) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  if (!tenderSettings(access.organizationId).bank) {
    return failure("VALIDATION", "Bank transfer is not accepted.", { tender: ["Bank transfer is not accepted."] });
  }
  const reference = body.reference?.trim() ?? "";
  if (!body.bankName?.trim() || !reference || !body.transferDate?.trim() || !body.evidence?.trim()) {
    return failure("VALIDATION", "Enter the bank name, reference, date, and evidence.", { bank: ["Complete the transfer."] });
  }
  const duplicate = db.payments.some((item) => item.organizationId === access.organizationId && item.tender === "bank" && item.reference.toLowerCase() === reference.toLowerCase());
  if (duplicate) {
    return failure("VALIDATION", DUP, { reference: [DUP] });
  }
  return start(access, body, "bank", "pending", {
    bankName: body.bankName.trim(),
    reference,
    transferDate: body.transferDate,
    evidence: body.evidence.trim(),
  });
}

export function recordGift(body: { invoiceId?: string; bookingId?: string; amount?: string; reference?: string }) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const code = body.reference?.trim() ?? "";
  const reserved = reserveCredit(access.organizationId, code, body.amount ?? "");
  if ("error" in reserved) {
    return reserved;
  }
  const result = start(access, body, "gift", "verified", { reference: code });
  if ("error" in result) {
    releaseCredit(access.organizationId, code, money(body.amount) ?? 0);
  }
  return result;
}

export function checkoutCard(body: { invoiceId?: string; bookingId?: string; amount?: string }) {
  const access = gate();
  if ("error" in access) {
    return access;
  }
  const organization = db.organizations.find((item) => item.id === access.organizationId);
  if (!cardPaymentsOpen(access.organizationId) || organization?.connectStatus !== "enabled") {
    return failure("VALIDATION", CARD, { tender: [CARD] });
  }
  const scenario = getMockScenario();
  const status = scenario === "slow" ? "pending" : scenario === "error" ? "failed" : "initiated";
  return start(access, body, "card", status, {});
}

