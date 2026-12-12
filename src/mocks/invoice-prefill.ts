import { db } from "@/mocks/db";
import { invoiceSchema, type Invoice } from "@/schemas/invoices";

const VERIFIED_DEPOSIT_MINOR = 8000;

export function prefillInvoice(organizationId: string, source: { bookingId: string; sessionId: string; quoteId: string }): Invoice {
  const session = findSession(organizationId, source.sessionId);
  const bookingId = source.bookingId || session?.bookingId || "";
  const booking = db.bookings.find((item) => item.id === bookingId && item.organizationId === organizationId);
  const quote = db.quotes.find((item) => item.id === source.quoteId && item.organizationId === organizationId && item.status === "accepted");
  const service = db.services.find((item) => item.id === (booking?.serviceId || quote?.lines[0]?.serviceId));
  const tax = db.taxProfiles.find((item) => item.organizationId === organizationId && item.status === "published" && !item.exemption);
  const depositMinor = booking?.depositStatus === "verified" ? VERIFIED_DEPOSIT_MINOR : 0;
  return invoiceSchema.parse({
    id: "new",
    organizationId,
    clientId: quote?.clientId || booking?.clientId || "",
    bookingId,
    projectSessionId: session?.id ?? "",
    quoteId: quote?.id ?? "",
    status: "draft",
    dueDate: dueIn(14),
    depositMinor,
    lines: quote
      ? quote.lines.map((line) => ({
          id: line.id,
          description: db.services.find((item) => item.id === line.serviceId)?.name ?? "Service",
          quantity: line.quantity,
          rateMinor: line.rateMinor,
          discountMinor: line.discountMinor,
          taxProfileId: quote.taxProfileId || tax?.id || "",
        }))
      : [{
          id: "line_new",
          description: service?.name ?? "",
          quantity: 1,
          rateMinor: service?.price.amountMinor ?? 0,
          discountMinor: 0,
          taxProfileId: tax?.id ?? "",
        }],
  });
}

function findSession(organizationId: string, sessionId: string) {
  if (!sessionId) {
    return null;
  }
  for (const project of db.projects) {
    if (project.organizationId !== organizationId) {
      continue;
    }
    const session = project.sessions.find((item) => item.id === sessionId);
    if (session) {
      return session;
    }
  }
  return null;
}

function dueIn(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
