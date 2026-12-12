import { can } from "@/lib/permissions";
import { denied, failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { careRecordSchema } from "@/schemas/aftercare";
import { inquirySchema } from "@/schemas/inquiries";
import type { Booking } from "@/schemas/entities";
import { useSessionStore } from "@/stores/session-store";

import { portalClient } from "./portal-access";

function dueOn(offset: number, from = new Date()) {
  const date = new Date(from);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function assignAftercare(booking: Booking, actorId: string) {
  if (db.careRecords.some((item) => item.bookingId === booking.id)) {
    return;
  }
  const project = db.projects.find((item) => item.sessions.some((session) => session.bookingId === booking.id));
  const plan = db.aftercarePlans.find((item) => item.organizationId === booking.organizationId && item.serviceId === booking.serviceId)
    ?? db.aftercarePlans.find((item) => item.organizationId === booking.organizationId && project && item.style === project.style);
  if (!plan) {
    return;
  }
  const at = stamp();
  db.careRecords.push(careRecordSchema.parse({
    id: `care_${booking.id}`,
    organizationId: booking.organizationId,
    clientId: booking.clientId,
    projectId: project?.id ?? "",
    planId: plan.id,
    bookingId: booking.id,
    assignedAt: at,
    followUps: plan.followUps.map((offset) => ({ offset, dueOn: dueOn(offset), done: false })),
  }));
  const session = db.sessions.find((item) => item.bookingId === booking.id);
  if (session) {
    session.notes = [session.notes, `Aftercare plan assigned: ${plan.name}`].filter(Boolean).join(" ");
  }
  const client = db.clients.find((item) => item.id === booking.clientId);
  const optedIn = Boolean(client?.consents.marketing && client.consents.marketingConsent);
  if (optedIn) {
    booking.messages.push({ id: `msg_${booking.id}_care`, at, authorId: actorId, body: `${plan.name} was assigned.` });
  }
  if (project) {
    project.history.push({ at, actorId, reason: `Aftercare plan assigned: ${plan.name}` });
  }
  saveMockRecords();
}

function present(record: (typeof db.careRecords)[number], photosAllowed: boolean) {
  const plan = db.aftercarePlans.find((item) => item.id === record.planId);
  const today = dueOn(0);
  return {
    id: record.id,
    planName: plan?.name ?? "",
    guidance: plan?.guidance ?? "",
    photosAllowed: photosAllowed && Boolean(plan?.photoCheckIns),
    repeat: record.followUps.length > 0 && record.followUps.every((item) => item.dueOn < today),
    slug: db.profiles.find((item) => item.organizationId === record.organizationId)?.slug ?? "",
    followUps: record.followUps,
    journal: record.journal,
    photos: photosAllowed ? record.photos : [],
  };
}

function recordsFor(clientId: string, organizationId: string) {
  const client = db.clients.find((item) => item.id === clientId && item.organizationId === organizationId);
  const photosAllowed = Boolean(client?.consents.photos && client.consents.photoConsent);
  return db.careRecords
    .filter((item) => item.clientId === clientId && item.organizationId === organizationId)
    .map((item) => present(item, photosAllowed));
}

export function handleAftercare(path: string, method: string) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.clients")) {
    return denied();
  }
  const url = new URL(path, "http://mock.local");
  const clientId = url.searchParams.get("client") ?? "";
  if (method === "GET" && url.pathname === "/aftercare/plans") {
    if (!can(session.role, "studio.consent.edit")) {
      return denied();
    }
    return { data: { plans: db.aftercarePlans.filter((item) => item.organizationId === session.organizationId) } };
  }
  if (method === "GET") {
    return { data: { records: recordsFor(clientId, session.organizationId), requests: touchUps(clientId, session.organizationId) } };
  }
  return failure("NOT_FOUND", "That aftercare action was not found.", { id: ["Unknown id"] });
}

function touchUps(clientId: string, organizationId: string) {
  return db.inquiries
    .filter((item) => item.clientId === clientId && item.organizationId === organizationId && item.source === "touch-up request")
    .map((item) => ({ id: item.id, description: item.description }));
}

export function portalCare() {
  const access = portalClient("client.aftercare");
  if ("error" in access) {
    return access;
  }
  return { data: { records: recordsFor(access.client.id, access.client.organizationId) } };
}

export function addJournal(id: string, body: unknown) {
  const access = portalClient("client.aftercare");
  if ("error" in access) {
    return access;
  }
  const record = db.careRecords.find((item) => item.id === id && item.clientId === access.client.id);
  const text = body && typeof body === "object" && "body" in body ? String(body.body).trim() : "";
  if (!record || !text) {
    return record ? failure("VALIDATION", "Enter a journal note.", { body: ["Enter a journal note."] }) : denied();
  }
  record.journal.push({ id: `jnl_${crypto.randomUUID().slice(0, 8)}`, at: stamp(), body: text });
  saveMockRecords();
  return portalCare();
}

export function addPhoto(id: string, body: unknown) {
  const access = portalClient("client.aftercare");
  if ("error" in access) {
    return access;
  }
  const record = db.careRecords.find((item) => item.id === id && item.clientId === access.client.id);
  const allowed = Boolean(access.client.consents.photos && access.client.consents.photoConsent);
  if (!record || !allowed) {
    return denied();
  }
  const name = body && typeof body === "object" && "name" in body ? String(body.name).trim() : "";
  const size = body && typeof body === "object" && "size" in body ? Number(body.size) : 0;
  if (!name) {
    return failure("VALIDATION", "Choose a photo.", { photo: ["Choose a photo."] });
  }
  record.photos.push({ id: `pic_${crypto.randomUUID().slice(0, 8)}`, name, size: Number.isFinite(size) ? size : 0, at: stamp() });
  saveMockRecords();
  return portalCare();
}

export function requestTouchUp(id: string, body: unknown) {
  const access = portalClient("client.aftercare");
  if ("error" in access) {
    return access;
  }
  const record = db.careRecords.find((item) => item.id === id && item.clientId === access.client.id);
  const text = body && typeof body === "object" && "body" in body ? String(body.body).trim() : "";
  if (!record || !text) {
    return record ? failure("VALIDATION", "Describe the touch-up.", { body: ["Describe the touch-up."] }) : denied();
  }
  const existing = db.inquiries.find((item) => item.clientId === access.client.id && item.projectId === record.projectId && item.source === "touch-up request" && item.description === text);
  if (!existing) {
    const at = stamp();
    db.inquiries.push(inquirySchema.parse({
      id: `inq_${crypto.randomUUID().slice(0, 8)}`,
      organizationId: access.client.organizationId,
      source: "touch-up request",
      createdAt: at,
      updatedAt: at,
      consent: true,
      stage: "new",
      name: access.client.displayName,
      email: access.client.contact.email,
      phone: access.client.contact.phone,
      description: text,
      clientId: access.client.id,
      projectId: record.projectId,
    }));
    saveMockRecords();
  }
  return portalCare();
}
