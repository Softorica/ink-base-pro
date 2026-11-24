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
  personName,
  present,
  slotFits,
  stamp,
  suggestedDate,
} from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { offeredArtistIds } from "@/mocks/profile-api";
import { offerFor } from "@/mocks/waitlist-api";
import type { ApiErrorBody } from "@/schemas/common";
import { calendarSchema, cancelSchema, createBookingSchema, rescheduleSchema } from "@/schemas/calendar";
import type { Booking } from "@/schemas/entities";
import { useSessionStore } from "@/stores/session-store";

const STATUS_ACTION = {
  confirmed: "confirmed",
  cancelled: "cancelled",
  no_show: "no_show",
  hold: "held",
} as const;

export function handleBookings(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const url = new URL(path, "http://mock.local");
  if (method === "GET" && url.pathname === "/calendar") {
    return calendarView(url.searchParams.get("branchId") ?? "", url.searchParams.get("artistId") ?? "");
  }
  if (method === "POST" && url.pathname === "/bookings") {
    return createBooking(body);
  }
  const match = url.pathname.match(/^\/bookings\/([^/]+)(?:\/(confirm|cancel|reschedule|no-show|hold))?$/);
  if (!match) {
    return failure("NOT_FOUND", "That booking was not found.", { id: ["Unknown id"] });
  }
  const id = match[1] ?? "";
  const action = match[2];
  if (method === "GET" && !action) {
    return detail(id);
  }
  if (method === "POST" && action === "confirm") {
    return changeStatus(id, "confirmed", "");
  }
  if (method === "POST" && action === "hold") {
    return changeStatus(id, "hold", "");
  }
  if (method === "POST" && action === "no-show") {
    const parsed = cancelSchema.safeParse(body);
    if (!parsed.success) {
      return failure("VALIDATION", "A reason is required.", { reason: ["required"] });
    }
    return changeStatus(id, "no_show", parsed.data.reason);
  }
  if (method === "POST" && action === "cancel") {
    const parsed = cancelSchema.safeParse(body);
    if (!parsed.success) {
      return failure("VALIDATION", "A reason is required.", { reason: ["required"] });
    }
    return changeStatus(id, "cancelled", parsed.data.reason);
  }
  if (method === "POST" && action === "reschedule") {
    return reschedule(id, body);
  }
  return failure("NOT_FOUND", "That booking was not found.", { id: ["Unknown id"] });
}

function calendarView(branchId: string, artistId: string) {
  const gate = access(branchId);
  if ("error" in gate) {
    return gate;
  }
  const { session, branch, artistOnly } = gate;
  const artistFilter = artistOnly ? session.userId : artistId;
  const artists = artistsFor(branch);
  const bookings = db.bookings
    .filter((item) => item.branchId === branch.id && (!artistFilter || item.artistId === artistFilter))
    .map(present);
  return {
    data: calendarSchema.parse({
      timezone: branch.timezone,
      suggestedDate: suggestedDate(branch),
      hours: branch.hours,
      artists: artistOnly ? artists.filter((item) => item.id === session.userId) : artists,
      clients: db.clients
        .filter((item) => item.organizationId === branch.organizationId)
        .map((item) => ({ id: item.id, name: item.displayName })),
      services: db.services
        .filter((item) => item.organizationId === branch.organizationId && item.visibility === "published")
        .map((item) => ({ id: item.id, name: item.name, durationMinutes: item.durationMinutes })),
      offers: db.services
        .filter((item) => item.organizationId === branch.organizationId && item.visibility === "published")
        .map((item) => ({ serviceId: item.id, artistIds: offeredArtistIds(branch.id, item.id, artists) })),
      bookings,
      waitlist: db.waitlist
        .filter((item) => item.branchId === branch.id)
        .map((item) => ({
          id: item.id,
          clientId: item.clientId,
          clientName: db.clients.find((client) => client.id === item.clientId)?.displayName ?? item.clientId,
          serviceId: item.serviceId,
          serviceName: db.services.find((service) => service.id === item.serviceId)?.name ?? item.serviceId,
          artistId: item.artistId,
          artistName: item.artistId ? personName(item.artistId) : null,
          from: item.from,
          to: item.to,
        })),
    }),
  };
}

function createBooking(body: unknown) {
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
  if (!slotFits(opened.branch, parsed.data.date, parsed.data.time, service.durationMinutes)) {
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
  saveMockRecords();
  return detail(booking.id);
}

function changeStatus(id: string, status: "confirmed" | "cancelled" | "no_show" | "hold", reason: string) {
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
  const offer = status === "cancelled" ? offerFor(result.booking) : null;
  result.booking.status = status;
  result.booking.holdExpiresAt = status === "hold" ? stamp(new Date(Date.now() + 2 * 60 * 60 * 1000)) : null;
  result.booking.version += 1;
  result.booking.history.push({ at: stamp(), actorId: result.actorId, action: STATUS_ACTION[status], reason });
  saveMockRecords();
  return detail(id, offer);
}

function reschedule(id: string, body: unknown) {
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
  if (!slotFits(result.branch, parsed.data.date, parsed.data.time, result.booking.durationMinutes)) {
    return failure("CLOSED", CLOSED, { time: [CLOSED] });
  }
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
  saveMockRecords();
  return detail(id);
}

