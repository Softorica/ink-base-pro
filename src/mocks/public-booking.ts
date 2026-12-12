import { depositAmountCents } from "@/lib/deposit";
import { atLocalTime } from "@/lib/studio-dates";
import { conflict, failure, stamp } from "@/mocks/booking-access";
import { visitChangeTerms } from "@/mocks/cancellation-policy";
import { db, saveMockRecords } from "@/mocks/db";
import { bookingFor, listAvailability, openSlots, presentHold, publishedStudio } from "@/mocks/public-booking-slots";
import type { ApiErrorBody } from "@/schemas/common";
import { clientSchema, type Booking } from "@/schemas/entities";
import { holdInputSchema } from "@/schemas/public-booking";
import { cardPaymentsOpen, tenderSettings } from "@/mocks/tender-settings";
import { getMockScenario } from "@/stores/mock-scenario-store";

const HOLD_MS = 10 * 60 * 1000;

export function handlePublicBooking(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const [pathname, query = ""] = path.split("?");
  const parts = (pathname ?? "").split("/").filter(Boolean);
  const slug = parts[2] ? decodeURIComponent(parts[2]) : "";
  const organization = publishedStudio(slug);
  if (!organization || parts[0] !== "public" || parts[1] !== "studios") {
    return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
  }
  if (parts[3] === "availability" && method === "GET") {
    return listAvailability(organization.id, new URLSearchParams(query));
  }
  if (parts[3] === "booking-holds" && method === "POST" && parts.length === 4) {
    return createHold(organization.id, body);
  }
  if (parts[3] === "booking-holds" && method === "GET" && parts[4]) {
    const booking = bookingFor(slug, decodeURIComponent(parts[4]));
    return booking ? presentHold(booking) : failure("NOT_FOUND", "That hold was not found.", { id: ["Unknown id"] });
  }
  if (parts[3] === "checkout" && method === "POST") {
    return checkout(slug, body);
  }
  if (parts[3] === "payments" && parts[4] === "verify" && method === "POST") {
    return verify(slug, body);
  }
  if (parts[3] === "bookings" && parts[5] === "cancel" && method === "POST" && parts[4]) {
    return cancel(slug, decodeURIComponent(parts[4]));
  }
  return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
}

function createHold(organizationId: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const parsed = holdInputSchema.safeParse(body);
  if (!parsed.success) {
    const phone = (body as { phone?: string } | null)?.phone ?? "";
    return failure("VALIDATION", "Check the highlighted fields.", {
      name: ["required"],
      email: ["email"],
      phone: [phone.replace(/\D/g, "").length < 7 ? "phone" : "required"],
      age: ["required"],
    });
  }
  if (parsed.data.phone.replace(/\D/g, "").length < 7) {
    return failure("VALIDATION", "Check the highlighted fields.", { phone: ["phone"] });
  }
  const branch = db.branches.find((item) => item.id === parsed.data.branchId && item.organizationId === organizationId);
  const service = db.services.find((item) => item.id === parsed.data.serviceId && item.organizationId === organizationId && item.visibility === "published");
  if (!branch || !service) {
    return failure("VALIDATION", "Choose a published service.", { serviceId: ["required"] });
  }
  const open = openSlots(branch, service, parsed.data.artistId, parsed.data.date).some((slot) => slot.time === parsed.data.time);
  if (!open) {
    return failure("CONFLICT", "That time is already booked.", { time: ["taken"] });
  }
  const client = clientSchema.parse({
    id: `cli_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    displayName: parsed.data.name,
    contact: { email: parsed.data.email, phone: parsed.data.phone },
    consents: { marketing: false },
  });
  const booking: Booking = {
    id: `bkg_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    branchId: branch.id,
    clientId: client.id,
    serviceId: service.id,
    artistId: parsed.data.artistId,
    startsAt: atLocalTime(parsed.data.date, parsed.data.time, branch.timezone),
    durationMinutes: service.durationMinutes,
    status: "hold",
    notes: parsed.data.notes,
    station: "Guest",
    depositStatus: "pending",
    depositAmountCents: depositAmountCents(service),
    holdExpiresAt: stamp(new Date(Date.now() + HOLD_MS)),
    history: [
      { at: stamp(), actorId: "guest", action: "created", reason: "" },
      { at: stamp(), actorId: "guest", action: "held", reason: "" },
    ],
    messages: [],
    version: 1,
  };
  if (conflict(booking)) {
    return failure("CONFLICT", "That time is already booked.", { time: ["taken"] });
  }
  db.clients.push(client);
  db.bookings.push(booking);
  saveMockRecords();
  return presentHold(booking);
}

function checkout(slug: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const input = body as { holdId?: string; method?: string; acceptPolicy?: boolean };
  const booking = bookingFor(slug, input.holdId ?? "");
  if (!booking) {
    return failure("NOT_FOUND", "That hold was not found.", { id: ["Unknown id"] });
  }
  if (!input.acceptPolicy) {
    return failure("VALIDATION", "Accept the deposit and cancellation policy.", { policy: ["policy"] });
  }
  if (booking.status === "hold" && booking.holdExpiresAt && Date.parse(booking.holdExpiresAt) <= Date.now()) {
    return failure("HOLD_EXPIRED", "This hold has expired.", { hold: ["expired"] });
  }
  const method = input.method === "bank" ? "bank" : "card";
  const settings = tenderSettings(booking.organizationId);
  if (method === "bank" && !settings.bank) {
    return failure("VALIDATION", "Bank transfer is not accepted.", { method: ["Bank transfer is not accepted."] });
  }
  if (method === "card" && !cardPaymentsOpen(booking.organizationId)) {
    return failure("VALIDATION", "Card payments need Stripe Connect.", { method: ["Card payments need Stripe Connect."] });
  }
  const scenario = getMockScenario();
  if (method === "bank" || scenario === "slow") {
    booking.status = "pending";
    booking.depositStatus = "pending";
    booking.holdExpiresAt = null;
    booking.version += 1;
    saveMockRecords();
    return { data: { outcome: "pending", method, bookingId: booking.id, depositStatus: "pending", status: "pending" } };
  }
  if (scenario === "error") {
    booking.depositStatus = "failed";
    booking.version += 1;
    saveMockRecords();
    return { data: { outcome: "failed", method, bookingId: booking.id, depositStatus: "failed", status: booking.status } };
  }
  booking.depositStatus = "initiated";
  booking.version += 1;
  saveMockRecords();
  return { data: { outcome: "redirect", method, bookingId: booking.id, depositStatus: "initiated", status: booking.status } };
}

function verify(slug: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const booking = bookingFor(slug, (body as { holdId?: string }).holdId ?? "");
  if (!booking) {
    return failure("NOT_FOUND", "That hold was not found.", { id: ["Unknown id"] });
  }
  if (booking.status === "confirmed" && booking.depositStatus === "verified") {
    return { data: { outcome: "confirmed", method: "card", bookingId: booking.id, depositStatus: "verified", status: "confirmed" } };
  }
  if (booking.depositStatus !== "initiated") {
    return failure("WEBHOOK_REJECTED", "A verified payment event has not arrived for this checkout.", { payment: ["pending"] });
  }
  if (booking.status === "hold" && booking.holdExpiresAt && Date.parse(booking.holdExpiresAt) <= Date.now()) {
    return failure("HOLD_EXPIRED", "This hold has expired.", { hold: ["expired"] });
  }
  booking.status = "confirmed";
  booking.depositStatus = "verified";
  booking.holdExpiresAt = null;
  booking.version += 1;
  booking.history.push({ at: stamp(), actorId: "guest", action: "confirmed", reason: "verified payment" });
  saveMockRecords();
  return { data: { outcome: "confirmed", method: "card", bookingId: booking.id, depositStatus: "verified", status: "confirmed" } };
}

function cancel(slug: string, id: string): { data: unknown } | { error: ApiErrorBody } {
  const booking = bookingFor(slug, id);
  if (!booking) {
    return failure("NOT_FOUND", "That booking was not found.", { id: ["Unknown id"] });
  }
  const terms = visitChangeTerms(booking);
  if (!terms.allowed && booking.status !== "cancelled") {
    return failure("VALIDATION", "This visit can no longer be changed.", { booking: ["locked"] });
  }
  if (booking.status !== "cancelled") {
    booking.status = "cancelled";
    booking.holdExpiresAt = null;
    booking.version += 1;
    booking.history.push({ at: stamp(), actorId: "guest", action: "cancelled", reason: "guest cancelled" });
    saveMockRecords();
  }
  return { data: { outcome: "cancelled", method: null, bookingId: booking.id, depositStatus: booking.depositStatus, status: "cancelled" } };
}
