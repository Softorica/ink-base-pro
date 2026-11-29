import { can } from "@/lib/permissions";
import { artistsFor, denied, failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { clientSchema } from "@/schemas/entities";
import { inquiryQuoteSchema, LEAD_STAGES, type Inquiry, type LeadStage } from "@/schemas/inquiries";
import { useSessionStore } from "@/stores/session-store";

export function handleInquiries(path: string, method: string, body: unknown) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.inquiries")) {
    return denied();
  }
  const url = new URL(path, "http://mock.local");
  const id = url.pathname.split("/")[2] ?? "";
  const action = url.pathname.split("/")[3] ?? "";
  if (method === "GET" && url.pathname === "/inquiries") {
    return list(session.organizationId);
  }
  const inquiry = db.inquiries.find((item) => item.id === id && item.organizationId === session.organizationId);
  if (!inquiry) {
    return db.inquiries.some((item) => item.id === id) ? denied() : failure("NOT_FOUND", "That inquiry was not found.", { id: ["Unknown id"] });
  }
  if (method === "GET" && !action) {
    return { data: present(inquiry) };
  }
  if (method === "POST" && action === "stage") {
    return move(inquiry, body, session.userId);
  }
  if (method === "POST" && action === "reply") {
    return reply(inquiry, body, session.userId);
  }
  if (method === "POST" && action === "assign") {
    return assign(inquiry, body);
  }
  if (method === "POST" && action === "quote") {
    return quote(inquiry, body, session.userId);
  }
  if (method === "POST" && action === "convert") {
    return convert(inquiry);
  }
  return failure("NOT_FOUND", "That inquiry was not found.", { id: ["Unknown id"] });
}

function list(organizationId: string) {
  const inquiries = db.inquiries
    .filter((item) => item.organizationId === organizationId)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .map((item) => ({
      id: item.id,
      name: item.name,
      email: item.email,
      source: item.source,
      stage: item.stage,
      createdAt: item.createdAt,
    }));
  return { data: { inquiries } };
}

function move(inquiry: Inquiry, body: unknown, actorId: string) {
  const stage = typeof body === "object" && body && "stage" in body ? String(body.stage) : "";
  const reason = typeof body === "object" && body && "reason" in body ? String(body.reason).trim() : "";
  if (!LEAD_STAGES.includes(stage as LeadStage)) {
    return failure("VALIDATION", "Check the highlighted fields.", { stage: ["invalid"] });
  }
  if (stage === "lost" && !reason) {
    return failure("VALIDATION", "Enter a reason.", { reason: ["reasonRequired"] });
  }
  const next = stage as LeadStage;
  if (next !== inquiry.stage) {
    inquiry.transitions.push({ at: stamp(), actorId, from: inquiry.stage, to: next, reason });
    inquiry.stage = next;
    inquiry.lostReason = next === "lost" ? reason : inquiry.lostReason;
    inquiry.updatedAt = stamp();
    saveMockRecords();
  }
  return { data: present(inquiry) };
}

function reply(inquiry: Inquiry, body: unknown, actorId: string) {
  const text = typeof body === "object" && body && "body" in body ? String(body.body).trim() : "";
  if (!text) {
    return failure("VALIDATION", "Enter a reply.", { body: ["replyRequired"] });
  }
  inquiry.messages.push({ id: `msg_${crypto.randomUUID().slice(0, 8)}`, at: stamp(), authorId: actorId, body: text });
  inquiry.updatedAt = stamp();
  saveMockRecords();
  return { data: present(inquiry) };
}

function assign(inquiry: Inquiry, body: unknown) {
  const artistId = typeof body === "object" && body && "artistId" in body ? String(body.artistId) : "";
  if (artistId && !options(inquiry.organizationId).artists.some((item) => item.id === artistId)) {
    return failure("VALIDATION", "Choose an artist at this studio.", { artistId: ["invalid"] });
  }
  inquiry.assignedArtistId = artistId;
  inquiry.updatedAt = stamp();
  saveMockRecords();
  return { data: present(inquiry) };
}

function quote(inquiry: Inquiry, body: unknown, actorId: string) {
  const amount = typeof body === "object" && body && "amount" in body ? String(body.amount).trim() : "";
  const validUntil = typeof body === "object" && body && "validUntil" in body ? String(body.validUntil) : "";
  const notes = typeof body === "object" && body && "notes" in body ? String(body.notes) : "";
  if (!/^\d+$/.test(amount)) {
    return failure("VALIDATION", "Enter a whole dollar amount.", { amount: ["budgetWhole"] });
  }
  const parsed = inquiryQuoteSchema.safeParse({ amountMinor: Number(amount) * 100, currency: "USD", validUntil, notes });
  if (!parsed.success) {
    return failure("VALIDATION", "Enter a valid date.", { validUntil: ["dateInvalid"] });
  }
  inquiry.quote = parsed.data;
  if (inquiry.stage !== "quoted" && inquiry.stage !== "booked" && inquiry.stage !== "lost") {
    inquiry.transitions.push({ at: stamp(), actorId, from: inquiry.stage, to: "quoted", reason: "Quote saved." });
    inquiry.stage = "quoted";
  }
  inquiry.updatedAt = stamp();
  saveMockRecords();
  return { data: present(inquiry) };
}

function convert(inquiry: Inquiry) {
  const email = inquiry.email.toLowerCase();
  let client = db.clients.find((item) => item.organizationId === inquiry.organizationId && item.contact.email.toLowerCase() === email);
  if (!client) {
    client = clientSchema.parse({
      id: `cli_${crypto.randomUUID().slice(0, 8)}`,
      organizationId: inquiry.organizationId,
      displayName: inquiry.name,
      contact: { email: inquiry.email, phone: inquiry.phone },
      consents: { marketing: false },
      preferences: `${inquiry.style}, ${inquiry.placement}`.replace(/^, |, $/g, ""),
      notes: inquiry.description,
      tags: ["Inquiry"],
    });
    db.clients.push(client);
  }
  inquiry.clientId = client.id;
  inquiry.updatedAt = stamp();
  saveMockRecords();
  return { data: present(inquiry) };
}

function present(inquiry: Inquiry) {
  const choice = options(inquiry.organizationId);
  const client = db.clients.find((item) => item.id === inquiry.clientId && item.organizationId === inquiry.organizationId);
  return { ...inquiry, clientName: client?.displayName ?? "", artists: choice.artists, services: choice.services };
}

function options(organizationId: string) {
  const branches = db.branches.filter((item) => item.organizationId === organizationId);
  const artists = branches.flatMap((branch) => artistsFor(branch));
  return {
    artists: artists.filter((artist, index) => artists.findIndex((item) => item.id === artist.id) === index),
    services: db.services
      .filter((item) => item.organizationId === organizationId && item.visibility === "published")
      .map((item) => ({ id: item.id, name: item.name })),
  };
}
