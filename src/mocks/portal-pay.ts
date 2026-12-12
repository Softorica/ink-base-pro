import { formatMoneyInput } from "@/lib/money-input";
import { failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { dueFor, presentPayment } from "@/mocks/payment-present";
import { settle } from "@/mocks/payment-logic";
import { cardPaymentsOpen } from "@/mocks/tender-settings";
import { paymentSchema } from "@/schemas/payments";
import { getMockScenario } from "@/stores/mock-scenario-store";

import { portalClient } from "./portal-access";

const CARD = "Card payments need Stripe Connect.";

function clientOf(payment: (typeof db.payments)[number]) {
  const invoice = db.invoices.find((item) => item.id === payment.invoiceId);
  const booking = db.bookings.find((item) => item.id === payment.bookingId);
  return invoice?.clientId ?? booking?.clientId ?? "";
}

export function listMoney() {
  const access = portalClient("client.payments");
  if ("error" in access) {
    return access;
  }
  const invoices = db.invoices.filter((item) => item.clientId === access.client.id && item.status !== "draft" && item.status !== "void");
  const payments = db.payments.filter((item) => clientOf(item) === access.client.id);
  const deposits = db.bookings.filter((item) => item.clientId === access.client.id && item.depositAmountCents > 0 && item.depositStatus !== "verified" && item.status !== "cancelled");
  return {
    data: {
      invoices: invoices.map((item) => ({ id: item.id, number: item.number, status: item.status, dueMinor: dueFor(item.organizationId, item.id, item.bookingId) })),
      payments: payments.map((item) => ({ id: item.id, amountMinor: item.amountMinor, status: item.status, tender: item.tender, receipt: item.status === "verified" })),
      deposits: deposits.map((item) => ({ id: item.id, dueMinor: dueFor(item.organizationId, "", item.id) })),
    },
  };
}

export function receipt(id: string) {
  const access = portalClient("client.payments");
  if ("error" in access) {
    return access;
  }
  const payment = db.payments.find((item) => item.id === id && clientOf(item) === access.client.id);
  if (!payment) {
    return failure("FORBIDDEN", "You do not have access.", {});
  }
  return { data: presentPayment(payment, access.session.role, access.session.userId) };
}

export function checkout(body: unknown) {
  const access = portalClient("client.payments");
  if ("error" in access) {
    return access;
  }
  const record = body && typeof body === "object" ? body as { bookingId?: string; invoiceId?: string; method?: string } : {};
  const method = record.method === "bank" ? "bank" : "card";
  const booking = db.bookings.find((item) => item.id === record.bookingId && item.clientId === access.client.id);
  const invoice = db.invoices.find((item) => item.id === record.invoiceId && item.clientId === access.client.id);
  if (!booking && !invoice) {
    return failure("FORBIDDEN", "You do not have access.", {});
  }
  if (method === "card" && !cardPaymentsOpen(access.client.organizationId)) {
    return failure("VALIDATION", CARD, { tender: [CARD] });
  }
  const due = dueFor(access.client.organizationId, invoice?.id ?? "", booking?.id ?? invoice?.bookingId ?? "");
  if (due <= 0) {
    return failure("VALIDATION", "Nothing is due.", { amount: ["Nothing is due."] });
  }
  const scenario = getMockScenario();
  const status = method === "bank" ? "pending" : scenario === "slow" ? "pending" : scenario === "error" ? "failed" : "initiated";
  const payment = paymentSchema.parse({
    id: `pay_portal_${db.payments.length + 1}`,
    organizationId: access.client.organizationId,
    invoiceId: invoice?.id ?? "",
    bookingId: booking?.id ?? invoice?.bookingId ?? "",
    amountMinor: due,
    status,
    tender: method,
    reference: method === "bank" ? `PORTAL-${stamp()}` : "",
    bankName: method === "bank" ? "Client transfer" : "",
    transferDate: method === "bank" ? new Date().toISOString().slice(0, 10) : "",
    evidence: method === "bank" ? "portal" : "",
    submittedBy: access.session.userId,
    createdOn: new Date().toISOString().slice(0, 10),
  });
  db.payments.push(payment);
  settle(payment, access.session.userId);
  return { data: { ...presentPayment(payment, access.session.role, access.session.userId), amountText: formatMoneyInput(payment.amountMinor) } };
}

export function verifyPayment(id: string) {
  const access = portalClient("client.payments");
  if ("error" in access) {
    return access;
  }
  const payment = db.payments.find((item) => item.id === id && clientOf(item) === access.client.id && item.tender === "card");
  if (!payment || payment.status !== "initiated") {
    return failure("WEBHOOK_REJECTED", "A verified payment event has not arrived for this checkout.", { payment: ["pending"] });
  }
  payment.status = "verified";
  payment.verifiedBy = "provider";
  settle(payment, access.session.userId);
  return { data: presentPayment(payment, access.session.role, access.session.userId) };
}
