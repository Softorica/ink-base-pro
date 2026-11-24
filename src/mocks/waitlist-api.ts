import {
  access,
  artistsFor,
  buildBooking,
  conflict,
  dayOf,
  detail,
  failure,
  slotFits,
  stamp,
} from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import type { ApiErrorBody } from "@/schemas/common";
import { waitlistInputSchema } from "@/schemas/calendar";
import type { Booking } from "@/schemas/entities";
import { useSessionStore } from "@/stores/session-store";

export function offerFor(booking: Booking) {
  const day = dayOf(booking);
  const match = db.waitlist.find(
    (entry) =>
      entry.branchId === booking.branchId &&
      entry.serviceId === booking.serviceId &&
      (!entry.artistId || entry.artistId === booking.artistId) &&
      entry.from <= day &&
      entry.to >= day,
  );
  if (!match) {
    return null;
  }
  return db.clients.find((client) => client.id === match.clientId)?.displayName ?? null;
}

export function handleWaitlist(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const url = new URL(path, "http://mock.local");
  if (method === "POST" && url.pathname === "/waitlist") {
    return addEntry(body);
  }
  const match = url.pathname.match(/^\/waitlist\/([^/]+)\/(remove|book)$/);
  if (!match || method !== "POST") {
    return failure("NOT_FOUND", "That waitlist entry was not found.", { id: ["Unknown id"] });
  }
  return match[2] === "remove" ? removeEntry(match[1] ?? "") : bookEntry(match[1] ?? "");
}

function addEntry(body: unknown) {
  const parsed = waitlistInputSchema.safeParse(body);
  if (!parsed.success || parsed.data.to < parsed.data.from) {
    return failure("VALIDATION", "Check the waitlist dates.", { form: ["invalid"] });
  }
  const opened = access(useSessionStore.getState().branchId);
  if ("error" in opened) {
    return opened;
  }
  const service = db.services.find((item) => item.id === parsed.data.serviceId && item.organizationId === opened.branch.organizationId);
  const client = db.clients.find((item) => item.id === parsed.data.clientId && item.organizationId === opened.branch.organizationId);
  if (!service || !client) {
    return failure("VALIDATION", "Choose a client and a service.", { form: ["invalid"] });
  }
  db.waitlist.push({
    id: `wait_${crypto.randomUUID().slice(0, 8)}`,
    organizationId: opened.branch.organizationId,
    branchId: opened.branch.id,
    clientId: client.id,
    serviceId: service.id,
    artistId: parsed.data.artistId || null,
    from: parsed.data.from,
    to: parsed.data.to,
    version: 1,
  });
  saveMockRecords();
  return { data: { id: db.waitlist.at(-1)?.id } };
}

function removeEntry(id: string) {
  const entry = db.waitlist.find((item) => item.id === id);
  if (!entry) {
    return failure("NOT_FOUND", "That waitlist entry was not found.", { id: ["Unknown id"] });
  }
  const opened = access(entry.branchId);
  if ("error" in opened) {
    return opened;
  }
  db.waitlist.splice(db.waitlist.indexOf(entry), 1);
  saveMockRecords();
  return { data: { id } };
}

function bookEntry(id: string) {
  const entry = db.waitlist.find((item) => item.id === id);
  if (!entry) {
    return failure("NOT_FOUND", "That waitlist entry was not found.", { id: ["Unknown id"] });
  }
  const opened = access(entry.branchId);
  if ("error" in opened) {
    return opened;
  }
  const service = db.services.find((item) => item.id === entry.serviceId);
  const artists = artistsFor(opened.branch);
  const artistId = entry.artistId || artists[0]?.id || "";
  if (!service || !artistId) {
    return failure("VALIDATION", "This entry cannot be booked.", { form: ["invalid"] });
  }
  const time = openTime(opened.branch, entry.from, service.durationMinutes, artistId);
  if (!time) {
    return failure("CONFLICT", "No open time in that window.", { time: ["full"] });
  }
  const booking = buildBooking({
    branch: opened.branch,
    clientId: entry.clientId,
    serviceId: service.id,
    artistId,
    date: entry.from,
    time,
    station: "Chair 1",
    notes: "",
    actorId: opened.session.userId,
    durationMinutes: service.durationMinutes,
  });
  booking.history[0] = { at: stamp(), actorId: opened.session.userId, action: "created", reason: "Created from the waitlist" };
  db.bookings.push(booking);
  db.waitlist.splice(db.waitlist.indexOf(entry), 1);
  saveMockRecords();
  return detail(booking.id);
}

function openTime(branch: (typeof db.branches)[number], date: string, minutes: number, artistId: string) {
  for (let minute = 10 * 60; minute < 18 * 60; minute += 30) {
    const time = `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
    if (!slotFits(branch, date, time, minutes)) {
      continue;
    }
    const startsAt = `${date}T${time}:00Z`;
    const probe = { id: "new", artistId, branchId: branch.id, station: "Chair 1", startsAt, durationMinutes: minutes };
    if (!conflict({ ...probe, startsAt: realStart(branch, date, time) })) {
      return time;
    }
  }
  return null;
}

function realStart(branch: (typeof db.branches)[number], date: string, time: string) {
  return buildBooking({
    branch,
    clientId: "x",
    serviceId: "x",
    artistId: "x",
    date,
    time,
    station: "Chair 1",
    notes: "",
    actorId: "x",
    durationMinutes: 30,
  }).startsAt;
}
