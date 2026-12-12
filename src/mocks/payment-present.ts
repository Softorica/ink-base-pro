import type { RoleId } from "@/lib/constants/roles";
import { bankReview } from "@/mocks/bank-policy";
import { formatMinor } from "@/lib/money";
import { personName } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import { presentInvoice } from "@/mocks/invoice-present";
import { tenderSettings } from "@/mocks/tender-settings";
import { paymentViewSchema, type Payment, type PaymentView } from "@/schemas/payments";

function verifiedOnBooking(bookingId: string) {
  return db.payments
    .filter((item) => item.bookingId === bookingId && item.status === "verified")
    .reduce((sum, item) => sum + item.amountMinor, 0);
}

export function dueFor(organizationId: string, invoiceId: string, bookingId: string) {
  const invoice = db.invoices.find((item) => item.id === invoiceId && item.organizationId === organizationId);
  if (invoice) {
    return presentInvoice(invoice).dueMinor;
  }
  const booking = db.bookings.find((item) => item.id === bookingId && item.organizationId === organizationId);
  if (!booking) {
    return 0;
  }
  return Math.max(0, booking.depositAmountCents - verifiedOnBooking(booking.id));
}

export function presentPayment(payment: Payment, role: RoleId, userId: string): PaymentView {
  const invoice = db.invoices.find((item) => item.id === payment.invoiceId);
  const booking = db.bookings.find((item) => item.id === payment.bookingId);
  const clientId = invoice?.clientId ?? booking?.clientId ?? "";
  const organization = db.organizations.find((item) => item.id === payment.organizationId);
  const review = bankReview(role, userId, payment.organizationId, payment.submittedBy);
  return paymentViewSchema.parse({
    ...payment,
    clientName: db.clients.find((item) => item.id === clientId)?.displayName ?? "",
    invoiceNumber: invoice?.number ?? "",
    dueMinor: dueFor(payment.organizationId, payment.invoiceId, payment.bookingId),
    currency: invoice?.currency ?? "USD",
    changeMinor: Math.max(0, payment.cashReceivedMinor - payment.amountMinor),
    submitterName: payment.submittedBy ? personName(payment.submittedBy) : "",
    verifierName: payment.verifiedBy ? personName(payment.verifiedBy) : "",
    canVerify: review.ok && payment.status === "pending" && payment.tender === "bank",
    reviewMessage: review.message,
    connectEnabled: organization?.connectStatus === "enabled",
  });
}

export function collectContext(organizationId: string, invoiceId: string, bookingId: string) {
  const rows = db.invoices
    .filter((item) => item.organizationId === organizationId)
    .map((item) => ({ invoice: item, view: presentInvoice(item) }))
    .filter((item) => item.view.dueMinor > 0 || item.invoice.id === invoiceId);
  const selected = rows.find((item) => item.invoice.id === invoiceId) ?? rows[0];
  const booking = db.bookings.find((item) => item.id === bookingId && item.organizationId === organizationId);
  const organization = db.organizations.find((item) => item.id === organizationId);
  const activeInvoice = bookingId && !invoiceId ? undefined : selected;
  return {
    invoiceId: activeInvoice?.invoice.id ?? "",
    bookingId: booking?.id ?? activeInvoice?.invoice.bookingId ?? "",
    clientName: booking
      ? db.clients.find((item) => item.id === booking.clientId)?.displayName ?? ""
      : activeInvoice?.view.clientName ?? "",
    invoiceNumber: activeInvoice?.invoice.number ?? "",
    dueMinor: activeInvoice ? activeInvoice.view.dueMinor : dueFor(organizationId, "", booking?.id ?? ""),
    currency: "USD",
    connectEnabled: organization?.connectStatus === "enabled",
    tenders: tenderSettings(organizationId),
    invoices: rows.map((item) => ({
      id: item.invoice.id,
      label: `${item.invoice.number || "Draft"} · ${item.view.clientName} · ${formatMinor(item.view.dueMinor, item.invoice.currency)}`,
      dueMinor: item.view.dueMinor,
    })),
  };
}
