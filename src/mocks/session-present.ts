import { sessionLots } from "@/mocks/inventory-api";
import { failure, owned, personName } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { queueStatus, sessionFor } from "@/mocks/session-status";
import { sessionSchema, type SessionRecord } from "@/schemas/sessions";
import type { Booking } from "@/schemas/entities";

export function saveNotes(id: string, body: unknown) {
  const opened = openSession(id);
  if ("error" in opened) {
    return opened;
  }
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  opened.session.notes = String(record.notes ?? "");
  const materials = Array.isArray(record.materials) ? record.materials : [];
  opened.session.materials = materials.map((item) => String(item).trim()).filter(Boolean);
  saveMockRecords();
  return view(id);
}

export function openSession(id: string) {
  const result = owned(id);
  if ("error" in result) {
    return result;
  }
  const session = sessionFor(id);
  if (!session) {
    return failure("VALIDATION", "Check the client in before starting the session.", { status: ["checked_in"] });
  }
  return { ...result, session };
}

export function view(id: string) {
  const result = owned(id);
  if ("error" in result) {
    return result;
  }
  const live = sessionFor(id);
  const session = live ?? sessionSchema.parse({
    id: `ses_${id}`,
    organizationId: result.booking.organizationId,
    bookingId: id,
    artistId: result.booking.artistId,
    status: "checked_in",
    checkedInAt: null,
    startedAt: null,
    pausedAt: null,
    finishedAt: null,
  });
  return { data: present(session, result.booking, Boolean(live)) };
}

function present(session: SessionRecord, booking: Booking, live: boolean) {
  const project = db.projects.find((item) => item.sessions.some((link) => link.bookingId === session.bookingId));
  return {
    ...session,
    clientName: clientName(booking.clientId),
    artistName: personName(session.artistId),
    station: booking.station,
    bookingStatus: booking.status,
    projectId: project?.id ?? "",
    queueStatus: queueStatus(booking),
    live,
    lots: sessionLots(booking.organizationId),
    links: db.lotLinks.filter((item) => item.sessionId === session.bookingId).map((item) => ({
      lotId: item.lotId,
      code: db.lots.find((lot) => lot.id === item.lotId)?.code ?? item.lotId,
      units: item.units,
    })),
  };
}

export function signedConsent(bookingId: string) {
  return db.issuedForms.find((form) => {
    if (form.bookingId !== bookingId || !form.signedAt) {
      return false;
    }
    const template = db.formTemplates.find((item) => item.id === form.templateId);
    return template?.currentVersion === form.versionNumber;
  });
}

export function clientName(id: string) {
  return db.clients.find((item) => item.id === id)?.displayName ?? id;
}
