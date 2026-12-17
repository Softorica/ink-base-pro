import { atLocalTime } from "@/lib/studio-dates";
import {
  CLOSED,
  CONFLICT,
  access,
  artistsFor,
  buildBooking,
  conflict,
  detail,
  failure,
  owned,
  slotFits,
  stamp,
} from "@/mocks/booking-access";
import { runEvent, suppressForBooking } from "@/mocks/automation-api";
import { db, saveMockRecords } from "@/mocks/db";
import { offeredArtistIds } from "@/mocks/profile-api";
import { noteBookingChange } from "@/mocks/project-history";
import { matchingOffers } from "@/mocks/waitlist-api";
import { createBookingSchema, rescheduleSchema } from "@/schemas/calendar";
import type { Booking } from "@/schemas/entities";
import { useSessionStore } from "@/stores/session-store";

const STATUS_ACTION = {
  confirmed: "confirmed",
  cancelled: "cancelled",
  no_show: "no_show",
  hold: "held",
} as const;

export function createBooking(body: unknown) {
  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the booking fields.", { form: ["invalid"] });
  }
  const opened = access(useSessionStore.getState().branchId);
  if ("error" in opened) {
    return opened;
  }
  const service = db.services.find((item) => item.id === parsed.data.serviceId && item.organizationId === opened.branch.organizationId);
  if (!service || (opened.artistOnly && parsed.data.artistId !== opened.session.userId)) {
    return failure("FORBIDDEN", "You do not have access.", {});
  }
  const offered = offeredArtistIds(opened.branch.id, service.id, artistsFor(opened.branch));
  if (!offered.includes(parsed.data.artistId)) {
    return failure("VALIDATION", "That artist is not eligible for this service.", { artistId: ["required"] });
  }
  if (!slotFits(opened.branch, parsed.data.date, parsed.data.time, service.durationMinutes, parsed.data.artistId, pad(service))) {
    return failure("CLOSED", CLOSED, { time: [CLOSED] });
  }
  const booking = buildBooking({
    branch: opened.branch,
    clientId: parsed.data.clientId,
    serviceId: service.id,
    artistId: parsed.data.artistId,
    date: parsed.data.date,
    time: parsed.data.time,
    station: parsed.data.station,
    notes: parsed.data.notes,
    actorId: opened.session.userId,
    durationMinutes: service.durationMinutes,
  });
  if (conflict(booking)) {
    return failure("CONFLICT", CONFLICT, { time: [CONFLICT] });
  }
  db.bookings.push(booking);
  markBooked(parsed.data.waitlistId);
  saveMockRecords();
  return detail(booking.id);
}

export function changeStatus(id: string, status: "confirmed" | "cancelled" | "no_show" | "hold", reason: string) {
  const result = owned(id);
  if ("error" in result) {
    return result;
  }
  if (result.booking.status === "cancelled" || result.booking.status === "no_show") {
    return failure("VALIDATION", "This booking can no longer change.", { status: [result.booking.status] });
  }
  if (status === "no_show" && (result.booking.status !== "confirmed" || Date.parse(result.booking.startsAt) >= Date.now())) {
    return failure("VALIDATION", "No-show applies to a past confirmed booking.", { status: ["confirmed"] });
  }
  const offers = status === "cancelled" ? matchingOffers(result.booking) : [];
  result.booking.status = status;
  result.booking.holdExpiresAt = status === "hold" ? stamp(new Date(Date.now() + 2 * 60 * 60 * 1000)) : null;
  result.booking.version += 1;
  result.booking.history.push({ at: stamp(), actorId: result.actorId, action: STATUS_ACTION[status], reason });
  if (status === "cancelled") suppressForBooking(result.booking);
  if (status === "confirmed") runEvent(result.booking, "booking-confirmed");
  saveMockRecords();
  return detail(id, offers);
}

export function reschedule(id: string, body: unknown) {
  const parsed = rescheduleSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "A reason and a new time are required.", { reason: ["required"] });
  }
  const result = owned(id);
  if ("error" in result) {
    return result;
  }
  if (result.booking.status === "cancelled" || result.booking.status === "no_show") {
    return failure("VALIDATION", "This booking cannot be moved.", { status: [result.booking.status] });
  }
  if (!slotFits(result.branch, parsed.data.date, parsed.data.time, result.booking.durationMinutes, parsed.data.artistId ?? result.booking.artistId, pad(db.services.find((item) => item.id === result.booking.serviceId)))) {
    return failure("CLOSED", CLOSED, { time: [CLOSED] });
  }
  const previousArtistId = result.booking.artistId;
  const artistId = parsed.data.artistId ?? result.booking.artistId;
  const startsAt = atLocalTime(parsed.data.date, parsed.data.time, result.branch.timezone);
  const next: Booking = { ...result.booking, artistId, startsAt };
  if (conflict(next)) {
    return failure("CONFLICT", CONFLICT, { time: [CONFLICT] });
  }
  result.booking.artistId = artistId;
  result.booking.startsAt = startsAt;
  result.booking.version += 1;
  result.booking.history.push({ at: stamp(), actorId: result.actorId, action: "rescheduled", reason: parsed.data.reason });
  noteBookingChange(result.booking, result.actorId, parsed.data.reason, previousArtistId);
  saveMockRecords();
  return detail(id);
}

function pad(service: { bufferMinutes: number; noticeHours: number } | undefined) {
  const before = service?.bufferMinutes ?? 0;
  return { before, after: before, noticeHours: service?.noticeHours ?? 0 };
}

function markBooked(id: string) {
  const entry = db.waitlist.find((item) => item.id === id);
  if (!entry) {
    return;
  }
  entry.status = "booked";
  entry.version += 1;
}
