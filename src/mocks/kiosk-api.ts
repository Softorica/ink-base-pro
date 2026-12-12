import { can } from "@/lib/permissions";
import { denied, failure, personName, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { presentIssued, reissueOutdated } from "@/mocks/form-api";
import { signIssued } from "@/mocks/form-sign";
import { bookingConsent, formStatus } from "@/mocks/form-status";
import { ensureSession, isToday } from "@/mocks/session-status";
import type { IssuedForm } from "@/schemas/forms";
import { useSessionStore } from "@/stores/session-store";

const GENERIC = "We could not match that visit.";
const LOCK_MS = 60_000;
const passes = new Map<string, string>();
let fails = 0;
let lockedUntil = 0;

function staff() {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "kiosk.use")) {
    return denied();
  }
  return session;
}

function digits(value: string) {
  return value.replace(/\D/g, "");
}

function mismatch() {
  fails += 1;
  if (fails >= 3) {
    lockedUntil = Date.now() + LOCK_MS;
  }
  return failure("VALIDATION", GENERIC, { visit: [fails >= 3 ? "locked" : "retry"] });
}

function matchBooking(reference: string, phone4: string) {
  const session = staff();
  if ("error" in session) {
    return session;
  }
  if (Date.now() < lockedUntil) {
    return failure("VALIDATION", GENERIC, { visit: ["locked"] });
  }
  const booking = db.bookings.find((item) => item.id === reference && item.organizationId === session.organizationId && item.branchId === session.branchId && isToday(item) && item.status !== "cancelled" && item.status !== "completed");
  const client = booking ? db.clients.find((item) => item.id === booking.clientId) : undefined;
  const tail = digits(client?.contact.phone ?? "").slice(-4);
  if (!booking || !client || tail !== phone4) {
    return mismatch();
  }
  fails = 0;
  lockedUntil = 0;
  const token = crypto.randomUUID();
  passes.set(token, booking.id);
  return { data: present(token) };
}

function bookingFor(token: string) {
  const session = staff();
  if ("error" in session) {
    return session;
  }
  const id = passes.get(token);
  const booking = id ? db.bookings.find((item) => item.id === id && item.organizationId === session.organizationId) : undefined;
  if (!booking) {
    return denied();
  }
  return { booking, session };
}

function openForm(bookingId: string, templateId: string) {
  const template = db.formTemplates.find((item) => item.id === templateId);
  const current = template?.currentVersion ?? 0;
  const group = db.issuedForms.filter((item) => item.bookingId === bookingId && item.templateId === templateId);
  if (group.some((item) => item.versionNumber === current && item.signedAt)) {
    return null;
  }
  return group.find((item) => item.versionNumber === current && !item.signedAt) ?? group.find((item) => formStatus(item, current) === "outdated") ?? null;
}

function present(token: string) {
  const found = bookingFor(token);
  if ("error" in found) {
    return found;
  }
  const { booking } = found;
  const client = db.clients.find((item) => item.id === booking.clientId);
  const service = db.services.find((item) => item.id === booking.serviceId);
  const project = db.projects.find((item) => item.sessions.some((session) => session.bookingId === booking.id));
  const templateIds = [...new Set(db.issuedForms.filter((item) => item.bookingId === booking.id).map((item) => item.templateId))];
  const forms = templateIds.flatMap((templateId) => {
    const item = openForm(booking.id, templateId);
    return item ? [presentIssued(item, false)] : [];
  });
  return {
    token,
    reference: booking.id,
    clientName: client?.displayName ?? "",
    serviceName: service?.name ?? "",
    artistName: personName(booking.artistId),
    startsAt: booking.startsAt,
    projectName: project?.style ?? "",
    consent: bookingConsent(booking.organizationId, booking.id),
    versionNumber: db.formTemplates.find((item) => item.organizationId === booking.organizationId)?.currentVersion ?? 1,
    forms,
  };
}

function ownedForm(token: string, id: string) {
  const found = bookingFor(token);
  if ("error" in found) {
    return found;
  }
  const item = db.issuedForms.find((entry) => entry.id === id && entry.bookingId === found.booking.id);
  return item ? { ...found, item } : denied();
}

export function handleKiosk(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  const parts = url.pathname.split("/").filter(Boolean);
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  if (method === "POST" && parts.length === 1) {
    return matchBooking(String(record.reference ?? "").trim(), digits(String(record.phone ?? "")).slice(-4));
  }
  const token = String(record.token ?? url.searchParams.get("token") ?? "");
  if (method === "GET") {
    const view = present(token);
    return "error" in view ? view : { data: view };
  }
  if (method === "POST" && parts[1] === "forms" && parts[3] === "resign") {
    const found = ownedForm(token, parts[2] ?? "");
    if ("error" in found) {
      return found;
    }
    const created = reissueOutdated(found.item);
    if ("error" in created) {
      return created;
    }
    const view = present(token);
    return "error" in view ? view : { data: view };
  }
  if (method === "POST" && parts[1] === "forms" && parts[3] === "sign") {
    const found = ownedForm(token, parts[2] ?? "");
    if ("error" in found) {
      return found;
    }
    const signed = signIssued(found.item, body, currentOf(found.item));
    if ("error" in signed) {
      return signed;
    }
    const view = present(token);
    return "error" in view ? view : { data: view };
  }
  if (method === "POST" && parts[1] === "check-in") {
    return checkIn(token);
  }
  return failure("NOT_FOUND", "That kiosk action was not found.", { id: ["Unknown id"] });
}

function currentOf(item: IssuedForm) {
  return db.formTemplates.find((entry) => entry.id === item.templateId)?.currentVersion ?? item.versionNumber;
}

function checkIn(token: string) {
  const found = bookingFor(token);
  if ("error" in found) {
    return found;
  }
  const consent = bookingConsent(found.booking.organizationId, found.booking.id);
  if (consent === "pending" || consent === "outdated") {
    return failure("VALIDATION", "Consent is required before check-in.", { consent: [consent] });
  }
  const session = ensureSession(found.booking, found.session.userId);
  if (session.status === "checked_in" && !found.booking.history.some((item) => item.action === "checked_in")) {
    found.booking.history.push({ at: stamp(), actorId: found.session.userId, action: "checked_in", reason: "" });
  }
  passes.delete(token);
  saveMockRecords();
  return { data: { status: "checked_in" } };
}
