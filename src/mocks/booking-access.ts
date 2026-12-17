import { closureCovers } from "@/lib/branch-status";
import { artistOnLeave } from "@/mocks/eligibility-write";
import { can } from "@/lib/permissions";
import { depositAmountCents } from "@/lib/deposit";
import { visitWindow } from "@/lib/booking-window";
import { atLocalTime, civilToday, instantDate, nextOpenDay, weekdayOf } from "@/lib/studio-dates";
import { bookingConsent } from "@/mocks/form-status";
import { queueStatus } from "@/mocks/session-status";
import { db } from "@/mocks/db";
import type { ApiErrorBody } from "@/schemas/common";
import { bookingDetailSchema, type SlotOffer } from "@/schemas/calendar";
import type { Booking } from "@/schemas/entities";
import { useSessionStore } from "@/stores/session-store";

export const CONFLICT = "That time is already booked.";
export const CLOSED = "The studio is closed then.";

export function denied(): { error: ApiErrorBody } {
  return { error: { code: "FORBIDDEN", message: "You do not have access.", fields: {} } };
}

export function failure(code: string, message: string, fields: Record<string, string[]>): { error: ApiErrorBody } {
  return { error: { code, message, fields } };
}

export function stamp(date = new Date()) {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

export function personName(userId: string) {
  const email = db.users.find((user) => user.id === userId)?.email ?? userId;
  const local = email.split("@")[0] ?? email;
  return local.charAt(0).toUpperCase() + local.slice(1);
}

export function access(branchId: string) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.calendar")) {
    return denied();
  }
  const membership = db.memberships.find(
    (item) => item.userId === session.userId && item.organizationId === session.organizationId && item.role === session.role,
  );
  const branch = db.branches.find((item) => item.id === branchId && item.organizationId === session.organizationId && item.status !== "disabled");
  if (!membership || !branch || (membership.branchScope && membership.branchScope !== branch.id)) {
    return denied();
  }
  return { session, branch, artistOnly: session.role === "artist" };
}

const BLOCKING = new Set<Booking["status"]>(["pending", "confirmed", "hold", "completed"]);

function blocksSlot(item: Booking) {
  if (!BLOCKING.has(item.status)) {
    return false;
  }
  return item.status !== "hold" || !item.holdExpiresAt || Date.parse(item.holdExpiresAt) > Date.now();
}

export function conflict(candidate: Pick<Booking, "id" | "artistId" | "branchId" | "station" | "startsAt" | "durationMinutes">) {
  return db.bookings.some(
    (item) =>
      item.id !== candidate.id &&
      blocksSlot(item) &&
      (item.artistId === candidate.artistId || (item.branchId === candidate.branchId && item.station === candidate.station)) &&
      overlaps(candidate.startsAt, candidate.durationMinutes, item.startsAt, item.durationMinutes),
  );
}

function overlaps(start: string, minutes: number, otherStart: string, otherMinutes: number) {
  const left = Date.parse(start);
  const right = Date.parse(otherStart);
  return left < right + otherMinutes * 60_000 && right < left + minutes * 60_000;
}

export function artistsFor(branch: (typeof db.branches)[number]) {
  const seen = new Set<string>();
  const eligible = new Set(db.eligibility.filter((item) => item.branchId === branch.id && item.eligible).map((item) => item.userId));
  return db.memberships
    .filter(
      (item) =>
        item.organizationId === branch.organizationId &&
        item.status === "active" &&
        (item.role === "artist" || item.role === "owner") &&
        (!item.branchScope || item.branchScope === branch.id || eligible.has(item.userId)),
    )
    .flatMap((item) => {
      if (seen.has(item.userId)) {
        return [];
      }
      seen.add(item.userId);
      return [{ id: item.userId, name: personName(item.userId) }];
    });
}

export function suggestedDate(branch: (typeof db.branches)[number]) {
  const today = civilToday(branch.timezone);
  if (!branch.hours[weekdayOf(today, branch.timezone)].closed) {
    return today;
  }
  return nextOpenDay(branch.hours, branch.timezone, today) ?? today;
}

export function present(item: Booking) {
  return {
    id: item.id,
    clientId: item.clientId,
    clientName: db.clients.find((client) => client.id === item.clientId)?.displayName ?? item.clientId,
    serviceName: db.services.find((service) => service.id === item.serviceId)?.name ?? item.serviceId,
    artistId: item.artistId,
    artistName: personName(item.artistId),
    startsAt: item.startsAt,
    durationMinutes: item.durationMinutes,
    status: item.status,
    station: item.station,
    holdExpiresAt: item.holdExpiresAt,
  };
}

export function slotFits(
  branch: (typeof db.branches)[number],
  date: string,
  time: string,
  minutes: number,
  artistId = "",
  rules: { before: number; after: number; noticeHours: number } = { before: 0, after: 0, noticeHours: 0 },
) {
  if (branch.status === "disabled" || closureCovers(branch.closures, date) || (artistId && artistOnLeave(artistId, date))) {
    return false;
  }
  return visitWindow(date, time, minutes, branch.hours, branch.timezone, rules.before, rules.after, rules.noticeHours);
}

export function owned(id: string) {
  const booking = db.bookings.find((item) => item.id === id);
  if (!booking) {
    return failure("NOT_FOUND", "That booking was not found.", { id: ["Unknown id"] });
  }
  const gate = access(booking.branchId);
  if ("error" in gate) {
    return gate;
  }
  if (gate.artistOnly && booking.artistId !== gate.session.userId) {
    return denied();
  }
  return { booking, actorId: gate.session.userId, branch: gate.branch };
}

export function detail(id: string, offers: SlotOffer[] = []) {
  const result = owned(id);
  if ("error" in result) {
    return result;
  }
  const branch = result.branch;
  const linked = db.projects.find(
    (item) => item.organizationId === result.booking.organizationId && item.sessions.some((session) => session.bookingId === result.booking.id),
  );
  return {
    data: bookingDetailSchema.parse({
      ...present(result.booking),
      projectId: linked?.id ?? "",
      projectTitle: linked ? `${linked.style} · ${linked.placement}` : "",
      consentStatus: bookingConsent(result.booking.organizationId, result.booking.id),
      queueStatus: result.booking.status === "cancelled" ? "" : queueStatus(result.booking),
      branchName: branch.name,
      timezone: branch.timezone,
      notes: result.booking.notes,
      depositStatus: result.booking.depositStatus,
      past: Date.parse(result.booking.startsAt) < Date.now(),
      offers,
      artists: artistsFor(branch),
      history: result.booking.history.map((entry) => ({ ...entry, actorName: personName(entry.actorId) })),
    }),
  };
}

export function dayOf(booking: Booking) {
  const branch = db.branches.find((item) => item.id === booking.branchId);
  return branch ? instantDate(booking.startsAt, branch.timezone) : booking.startsAt.slice(0, 10);
}

export function buildBooking(input: {
  branch: (typeof db.branches)[number];
  clientId: string;
  serviceId: string;
  artistId: string;
  date: string;
  time: string;
  station: string;
  notes: string;
  actorId: string;
  durationMinutes: number;
}): Booking {
  return {
    id: `bkg_${crypto.randomUUID().slice(0, 8)}`,
    organizationId: input.branch.organizationId,
    branchId: input.branch.id,
    clientId: input.clientId,
    serviceId: input.serviceId,
    artistId: input.artistId,
    startsAt: atLocalTime(input.date, input.time, input.branch.timezone),
    durationMinutes: input.durationMinutes,
    status: "pending",
    notes: input.notes,
    station: input.station,
    depositStatus: "pending",
    depositAmountCents: depositAmountCents(db.services.find((item) => item.id === input.serviceId) ?? { price: { amountMinor: 0 } }),
    holdExpiresAt: null,
    history: [{ at: stamp(), actorId: input.actorId, action: "created", reason: "" }],
    messages: [],
    version: 1,
  };
}
