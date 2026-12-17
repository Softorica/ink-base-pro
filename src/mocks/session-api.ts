import { can } from "@/lib/permissions";
import { bookingConsent } from "@/mocks/form-status";
import { denied, failure, owned, personName, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { ensureSession, isToday, queueStatus } from "@/mocks/session-status";
import { assignAftercare } from "@/mocks/aftercare-api";
import { consumeLot } from "@/mocks/inventory-api";
import { clientName, openSession, saveNotes, signedConsent, view } from "@/mocks/session-present";
import { useSessionStore } from "@/stores/session-store";

const STATIONS = ["Chair 1", "Chair 2"];
const NO_STATION = "No assigned workstation.";
const MISSING = "Consent is missing.";
const OUTDATED = "Consent outdated, re-sign required.";

export function handleReception(path: string, method: string, body: unknown) {
  const session = useSessionStore.getState();
  if (!session.authenticated || (!can(session.role, "studio.reception") && !can(session.role, "studio.calendar"))) {
    return denied();
  }
  const parts = new URL(path, "http://mock.local").pathname.split("/").filter(Boolean);
  if (method === "GET" && parts.length === 1) {
    return can(session.role, "studio.reception") ? { data: queue(session.branchId) } : denied();
  }
  if (method === "POST" && parts[2] === "check-in") {
    return checkIn(parts[1] ?? "");
  }
  if (method === "POST" && parts[2] === "station") {
    return assignStation(parts[1] ?? "", body);
  }
  return failure("NOT_FOUND", "That arrival was not found.", { id: ["Unknown id"] });
}

export function handleSessions(path: string, method: string, body: unknown) {
  const parts = new URL(path, "http://mock.local").pathname.split("/").filter(Boolean);
  const id = parts[1] ?? "";
  const action = parts[2] ?? "";
  if (method === "GET") {
    return view(id);
  }
  if (method === "POST" && action === "start") {
    return start(id);
  }
  if (method === "POST" && action === "pause") {
    return pause(id);
  }
  if (method === "POST" && action === "resume") {
    return resume(id);
  }
  if (method === "POST" && action === "finish") {
    return finish(id);
  }
  if (method === "POST" && action === "notes") {
    return saveNotes(id, body);
  }
  if (method === "POST" && action === "lots") {
    return applyLot(id, body);
  }
  return failure("NOT_FOUND", "That session was not found.", { id: ["Unknown id"] });
}

function queue(branchId: string) {
  const arrivals = db.bookings
    .filter((item) => item.branchId === branchId && item.status !== "cancelled" && isToday(item))
    .sort((left, right) => left.startsAt.localeCompare(right.startsAt))
    .map((item) => ({
      bookingId: item.id,
      clientName: clientName(item.clientId),
      artistName: personName(item.artistId),
      station: item.station,
      startsAt: item.startsAt,
      status: queueStatus(item),
      consent: bookingConsent(item.organizationId, item.id),
    }));
  return { arrivals, stations: STATIONS, clients: [] };
}

function checkIn(id: string) {
  const result = owned(id);
  if ("error" in result) {
    return result;
  }
  if (result.booking.status === "cancelled" || result.booking.status === "completed" || result.booking.status === "no_show") {
    return failure("VALIDATION", "This booking can no longer be checked in.", { status: [result.booking.status] });
  }
  const session = ensureSession(result.booking, result.actorId);
  if (session.status === "checked_in" && !result.booking.history.some((item) => item.action === "checked_in")) {
    result.booking.history.push({ at: stamp(), actorId: result.actorId, action: "checked_in", reason: "" });
  }
  saveMockRecords();
  return { data: queue(result.booking.branchId) };
}

function assignStation(id: string, body: unknown) {
  const result = owned(id);
  if ("error" in result) {
    return result;
  }
  const station = typeof body === "object" && body && "station" in body ? String(body.station) : "";
  if (station && !STATIONS.includes(station)) {
    return failure("VALIDATION", NO_STATION, { station: ["invalid"] });
  }
  result.booking.station = station;
  saveMockRecords();
  return { data: queue(result.booking.branchId) };
}

function start(id: string) {
  const result = owned(id);
  if ("error" in result) {
    return result;
  }
  if (runningClash(result.booking)) {
    return failure("CONFLICT", "That artist or station already has a session.", { session: ["overlap"] });
  }
  if (!result.booking.station.trim()) {
    return failure("VALIDATION", NO_STATION, { station: ["missing"] });
  }
  const consent = bookingConsent(result.booking.organizationId, result.booking.id);
  if (consent === "outdated") {
    return failure("VALIDATION", OUTDATED, { consent: ["outdated"] });
  }
  if (consent === "revoked") {
    return failure("VALIDATION", "Consent was revoked.", { consent: ["revoked"] });
  }
  if (consent === "expired") {
    return failure("VALIDATION", "This form has expired.", { consent: ["expired"] });
  }
  if (consent !== "signed") {
    return failure("VALIDATION", MISSING, { consent: ["missing"] });
  }
  const session = ensureSession(result.booking, result.actorId);
  if (session.status === "checked_in") {
    const signed = signedConsent(result.booking.id);
    session.status = "running";
    session.startedAt = stamp();
    session.artistId = result.booking.artistId;
    session.consentTemplateId = signed?.templateId ?? "";
    session.consentVersion = signed?.versionNumber ?? 0;
  }
  saveMockRecords();
  return view(id);
}

function pause(id: string) {
  const opened = openSession(id);
  if ("error" in opened) {
    return opened;
  }
  if (opened.session.status === "running") {
    opened.session.status = "paused";
    opened.session.pausedAt = stamp();
    saveMockRecords();
  }
  return view(id);
}

function resume(id: string) {
  const opened = openSession(id);
  if ("error" in opened) {
    return opened;
  }
  if (opened.session.status === "paused" && opened.session.pausedAt) {
    opened.session.pausedMs += Date.now() - Date.parse(opened.session.pausedAt);
    opened.session.pausedAt = null;
    opened.session.status = "running";
    saveMockRecords();
  }
  return view(id);
}

function applyLot(id: string, body: unknown) {
  const opened = owned(id);
  if ("error" in opened) {
    return opened;
  }
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const units = Number(record.units);
  const result = consumeLot(opened.booking.organizationId, opened.actorId, opened.booking.id, String(record.lotId ?? ""), Number.isInteger(units) ? units : 0);
  return "error" in result ? result : view(id);
}

function finish(id: string) {
  const opened = openSession(id);
  if ("error" in opened) {
    return opened;
  }
  const session = opened.session;
  if (session.status === "paused" && session.pausedAt) {
    session.pausedMs += Date.now() - Date.parse(session.pausedAt);
    session.pausedAt = null;
  }
  if (session.status === "running" || session.status === "paused") {
    session.status = "finished";
    session.finishedAt = stamp();
    opened.booking.status = "completed";
    opened.booking.history.push({ at: session.finishedAt, actorId: opened.actorId, action: "completed", reason: "" });
    assignAftercare(opened.booking, opened.actorId);
    for (const project of db.projects) {
      const link = project.sessions.find((item) => item.bookingId === opened.booking.id);
      if (link && !link.done) {
        link.done = true;
        project.history.push({ at: session.finishedAt, actorId: opened.actorId, reason: "Session completed." });
      }
    }
    saveMockRecords();
  }
  return view(id);
}

function runningClash(booking: { id: string; artistId: string; branchId: string; station: string }) {
  return db.sessions.some((session) => {
    if (session.bookingId === booking.id || (session.status !== "running" && session.status !== "paused")) {
      return false;
    }
    const other = db.bookings.find((item) => item.id === session.bookingId);
    if (!other) {
      return false;
    }
    const sameArtist = session.artistId === booking.artistId || other.artistId === booking.artistId;
    const sameStation = other.branchId === booking.branchId && other.station === booking.station && booking.station.trim() !== "";
    return sameArtist || sameStation;
  });
}

