import { atLocalTime, civilToday, instantDate } from "@/lib/studio-dates";
import { failure, personName, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { openSlots } from "@/mocks/public-booking-slots";
import { messageSchema } from "@/schemas/inquiries";

import { ownedBooking, portalClient } from "./portal-access";

const LOCKED = "This visit can no longer be changed.";

function terms(booking: (typeof db.bookings)[number]) {
  const organization = db.organizations.find((item) => item.id === booking.organizationId);
  const policy = organization?.cancellationPolicy ?? { noticeHours: 336, feeMinor: 2500 };
  const hours = (Date.parse(booking.startsAt) - Date.now()) / 3_600_000;
  const open = booking.status !== "cancelled" && booking.status !== "completed" && hours > 0;
  const inside = open && hours < policy.noticeHours;
  return {
    allowed: open,
    feeMinor: inside ? policy.feeMinor : 0,
    depositMinor: inside && booking.depositStatus === "verified" ? booking.depositAmountCents : 0,
  };
}

function visit(booking: (typeof db.bookings)[number]) {
  return {
    id: booking.id,
    serviceName: db.services.find((item) => item.id === booking.serviceId)?.name ?? booking.serviceId,
    startsAt: booking.startsAt,
    status: booking.status,
  };
}

export function listVisits() {
  const access = portalClient("client.appointments");
  if ("error" in access) {
    return access;
  }
  const rows = db.bookings.filter((item) => item.clientId === access.client.id).map(visit);
  const now = Date.now();
  const upcoming = rows.filter((item) => Date.parse(item.startsAt) > now && item.status !== "cancelled" && item.status !== "completed");
  const past = rows.filter((item) => !upcoming.some((next) => next.id === item.id));
  return { data: { upcoming, past, action: suggested(access.client.id) } };
}

function suggested(clientId: string) {
  const unsigned = db.issuedForms.find((item) => item.clientId === clientId && !item.signedAt);
  if (unsigned) {
    return { title: "Sign a form", href: "/portal/forms" };
  }
  const deposit = db.bookings.find((item) => item.clientId === clientId && item.depositStatus !== "verified" && item.depositAmountCents > 0 && item.status !== "cancelled");
  if (deposit) {
    return { title: "Pay a deposit", href: `/portal/payments?booking=${deposit.id}` };
  }
  const project = db.projects.find((item) => item.clientId === clientId && item.status === "awaiting_client_approval");
  return project ? { title: "Approve a design", href: `/portal/projects/${project.id}` } : null;
}

export function visitDetail(id: string, date: string) {
  const access = portalClient("client.appointments");
  if ("error" in access) {
    return access;
  }
  const booking = ownedBooking(access.client.id, id);
  if ("error" in booking) {
    return booking;
  }
  const branch = db.branches.find((item) => item.id === booking.branchId);
  const service = db.services.find((item) => item.id === booking.serviceId);
  const day = date || (branch ? instantDate(booking.startsAt, branch.timezone) : civilToday("UTC"));
  const slots = branch && service ? openSlots(branch, service, booking.artistId, day) : [];
  return {
    data: {
      ...visit(booking),
      artistName: personName(booking.artistId),
      branchName: branch?.name ?? "",
      date: day,
      ...terms(booking),
      depositDueMinor: booking.depositStatus === "verified" ? 0 : booking.depositAmountCents,
      slots,
      messages: booking.messages.map((item) => ({ ...item, author: personName(item.authorId) })),
    },
  };
}

export function cancelVisit(id: string) {
  const access = portalClient("client.appointments");
  if ("error" in access) {
    return access;
  }
  const booking = ownedBooking(access.client.id, id);
  if ("error" in booking) {
    return booking;
  }
  const rule = terms(booking);
  if (!rule.allowed) {
    return failure("VALIDATION", LOCKED, { booking: [LOCKED] });
  }
  booking.status = "cancelled";
  booking.version += 1;
  booking.history.push({ at: stamp(), actorId: access.session.userId, action: "cancelled", reason: `Fee ${rule.feeMinor}` });
  saveMockRecords();
  return visitDetail(id, "");
}

export function rescheduleVisit(id: string, body: unknown) {
  const access = portalClient("client.appointments");
  if ("error" in access) {
    return access;
  }
  const booking = ownedBooking(access.client.id, id);
  if ("error" in booking) {
    return booking;
  }
  const rule = terms(booking);
  if (!rule.allowed) {
    return failure("VALIDATION", LOCKED, { booking: [LOCKED] });
  }
  const record = body && typeof body === "object" ? body as { date?: string; time?: string } : {};
  const branch = db.branches.find((item) => item.id === booking.branchId);
  const service = db.services.find((item) => item.id === booking.serviceId);
  const open = branch && service && record.date && record.time
    ? openSlots(branch, service, booking.artistId, record.date).some((slot) => slot.time === record.time)
    : false;
  if (!branch || !open || !record.date || !record.time) {
    return failure("CONFLICT", "That time is already booked.", { time: ["taken"] });
  }
  booking.startsAt = atLocalTime(record.date, record.time, branch.timezone);
  booking.version += 1;
  booking.history.push({ at: stamp(), actorId: access.session.userId, action: "rescheduled", reason: record.time });
  saveMockRecords();
  return visitDetail(id, record.date);
}

export function postMessage(id: string, body: unknown) {
  const access = portalClient("client.appointments");
  if ("error" in access) {
    return access;
  }
  const booking = ownedBooking(access.client.id, id);
  if ("error" in booking) {
    return booking;
  }
  const text = body && typeof body === "object" && "body" in body ? String(body.body).trim() : "";
  if (!text) {
    return failure("VALIDATION", "Enter a message.", { body: ["Enter a message."] });
  }
  booking.messages.push(messageSchema.parse({ id: `msg_${crypto.randomUUID().slice(0, 8)}`, at: stamp(), authorId: access.session.userId, body: text }));
  saveMockRecords();
  return visitDetail(id, "");
}
