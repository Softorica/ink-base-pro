import { civilToday, instantDate } from "@/lib/studio-dates";
import { db } from "@/mocks/db";
import type { Booking } from "@/schemas/entities";
import type { SessionRecord } from "@/schemas/sessions";

export function sessionFor(bookingId: string) {
  return db.sessions.find((item) => item.bookingId === bookingId) ?? null;
}

export function queueStatus(booking: Booking) {
  if (booking.status === "no_show") {
    return "no_show" as const;
  }
  const session = sessionFor(booking.id);
  if (booking.status === "completed" || session?.status === "finished") {
    return "completed" as const;
  }
  if (session?.status === "running" || session?.status === "paused") {
    return "in_session" as const;
  }
  if (session?.status === "checked_in") {
    return "checked_in" as const;
  }
  return "expected" as const;
}

export function isToday(booking: Booking) {
  const branch = db.branches.find((item) => item.id === booking.branchId);
  if (!branch) {
    return false;
  }
  return instantDate(booking.startsAt, branch.timezone) === civilToday(branch.timezone);
}

export function ensureSession(booking: Booking, actorId: string): SessionRecord {
  const existing = sessionFor(booking.id);
  if (existing) {
    return existing;
  }
  const session: SessionRecord = {
    id: `ses_${booking.id}`,
    organizationId: booking.organizationId,
    bookingId: booking.id,
    artistId: booking.artistId || actorId,
    consentTemplateId: "",
    consentVersion: 0,
    status: "checked_in",
    checkedInAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    startedAt: null,
    pausedAt: null,
    finishedAt: null,
    pausedMs: 0,
    notes: "",
    materials: [],
  };
  db.sessions.push(session);
  return session;
}
