import { can } from "@/lib/permissions";
import { recordAudit } from "@/mocks/audit-log";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { CLIENT_PAGE_SIZE, clientFieldErrors, clientInputSchema, splitTags } from "@/schemas/clients";
import type { Client } from "@/schemas/entities";
import { useSessionStore } from "@/stores/session-store";

export function handleClients(path: string, method: string, body: unknown): { data: unknown } | { error: ReturnType<typeof denied>["error"] } {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.clients")) {
    return denied();
  }
  const url = new URL(path, "http://mock.local");
  const id = url.pathname.split("/")[2] ?? "";
  const action = url.pathname.split("/")[3] ?? "";
  if (method === "GET" && url.pathname === "/clients") {
    return listClients(session.organizationId, url.searchParams);
  }
  if (method === "POST" && url.pathname === "/clients") {
    return createClient(session.organizationId, body);
  }
  if (method === "POST" && url.pathname === "/clients/segments") {
    return saveSegment(session.organizationId, body);
  }
  const client = db.clients.find((item) => item.id === id && item.organizationId === session.organizationId);
  if (!client) {
    const other = db.clients.find((item) => item.id === id);
    if (other) {
      const seen = db.auditLog.some((item) => item.action === "cross-tenant" && item.before === id && item.actorId === session.userId);
      if (!seen) {
        recordAudit({ tenantId: other.organizationId, action: "cross-tenant", reason: "Cross-studio access denied", before: id, after: "denied" });
      }
      return denied();
    }
    return failure("NOT_FOUND", "That client was not found.", { id: ["Unknown id"] });
  }
  if (method === "GET" && !action) {
    return { data: present(client, session.role) };
  }
  if (method === "POST" && action === "archive") {
    client.archived = true;
    saveMockRecords();
    return { data: present(client, session.role) };
  }
  if (method === "POST" && action === "export") {
    if (!can(session.role, "studio.clients.export")) {
      return denied();
    }
    recordAudit({ tenantId: session.organizationId, action: "client-export", reason: "Client data export", before: "", after: client.id });
    return { data: client };
  }
  if (method === "POST" && !action) {
    return updateClient(client, body, session.role);
  }
  return failure("NOT_FOUND", "That client was not found.", { id: ["Unknown id"] });
}

function listClients(organizationId: string, query: URLSearchParams) {
  const segment = db.segments.find((item) => item.id === query.get("segment") && item.organizationId === organizationId);
  const search = (segment?.search || query.get("search") || "").trim().toLowerCase();
  const tag = segment?.tag || query.get("tag") || "";
  const archived = query.get("archived") === "1";
  const matched = db.clients
    .filter((item) => item.organizationId === organizationId && item.archived === archived)
    .filter((item) => !tag || item.tags.includes(tag))
    .filter((item) => {
      const hay = `${item.displayName} ${item.contact.email} ${item.contact.phone}`.toLowerCase();
      return !search || hay.includes(search);
    })
    .sort((left, right) => left.displayName.localeCompare(right.displayName));
  const pageCount = Math.max(1, Math.ceil(matched.length / CLIENT_PAGE_SIZE));
  const page = Math.min(Math.max(Number(query.get("page") || "1"), 1), pageCount);
  const start = (page - 1) * CLIENT_PAGE_SIZE;
  const tags = [...new Set(db.clients.filter((item) => item.organizationId === organizationId).flatMap((item) => item.tags))].sort();
  return {
    data: {
      clients: matched.slice(start, start + CLIENT_PAGE_SIZE).map(summary),
      page,
      pageCount,
      tags,
      segments: db.segments.filter((item) => item.organizationId === organizationId),
    },
  };
}

function createClient(organizationId: string, body: unknown) {
  const built = build(body);
  if ("error" in built) {
    return built;
  }
  if (db.clients.some((item) => item.organizationId === organizationId && item.contact.email === built.email)) {
    return failure("VALIDATION", "Check the highlighted fields.", { email: ["duplicateEmail"] });
  }
  const client: Client = {
    id: `cli_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    displayName: built.name,
    contact: { email: built.email, phone: built.phone },
    consents: built.consents,
    preferences: built.preferences,
    notes: built.notes,
    tags: built.tags,
    archived: false,
    userId: "",
  };
  db.clients.push(client);
  saveMockRecords();
  return { data: { id: client.id } };
}

function updateClient(client: Client, body: unknown, role: Parameters<typeof present>[1]) {
  const built = build(body);
  if ("error" in built) {
    return built;
  }
  const duplicate = db.clients.some(
    (item) => item.id !== client.id && item.organizationId === client.organizationId && item.contact.email === built.email,
  );
  if (duplicate) {
    return failure("VALIDATION", "Check the highlighted fields.", { email: ["duplicateEmail"] });
  }
  client.displayName = built.name;
  client.contact = { email: built.email, phone: built.phone };
  client.consents = built.consents;
  client.preferences = built.preferences;
  client.notes = built.notes;
  client.tags = built.tags;
  saveMockRecords();
  return { data: present(client, role) };
}

function saveSegment(organizationId: string, body: unknown) {
  const name = typeof body === "object" && body && "name" in body ? String(body.name).trim() : "";
  const tag = typeof body === "object" && body && "tag" in body ? String(body.tag) : "";
  const search = typeof body === "object" && body && "search" in body ? String(body.search) : "";
  if (!name) {
    return failure("VALIDATION", "Check the highlighted fields.", { name: ["nameRequired"] });
  }
  db.segments.push({ id: `seg_${crypto.randomUUID().slice(0, 8)}`, organizationId, name, tag, search });
  saveMockRecords();
  return { data: { id: db.segments.at(-1)?.id } };
}

function build(body: unknown) {
  const parsed = clientInputSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the highlighted fields.", { form: ["invalid"] });
  }
  const fields = clientFieldErrors(parsed.data);
  if (Object.keys(fields).length > 0) {
    return failure("VALIDATION", "Check the highlighted fields.", fields);
  }
  const outreach = parsed.data.outreach && parsed.data.outreachConsent;
  const photos = parsed.data.photos && parsed.data.photoConsent;
  return {
    name: parsed.data.displayName.trim(),
    email: parsed.data.email.trim(),
    phone: parsed.data.phone.trim(),
    preferences: parsed.data.preferences.trim(),
    notes: parsed.data.notes.trim(),
    tags: splitTags(parsed.data.tags),
    consents: {
      marketing: outreach,
      marketingConsent: parsed.data.outreachConsent && outreach,
      photos,
      photoConsent: parsed.data.photoConsent && photos,
    },
  };
}

function summary(client: Client) {
  return {
    id: client.id,
    displayName: client.displayName,
    email: client.contact.email,
    phone: client.contact.phone,
    tags: client.tags,
    outreach: client.consents.marketing && client.consents.marketingConsent,
    archived: client.archived,
  };
}

function present(client: Client, role: Parameters<typeof can>[0]) {
  const offered = client.consents.marketing && client.consents.marketingConsent;
  return {
    id: client.id,
    displayName: client.displayName,
    email: client.contact.email,
    phone: client.contact.phone,
    preferences: client.preferences,
    notes: client.notes,
    tags: client.tags,
    photos: client.consents.photos && client.consents.photoConsent,
    photoConsent: client.consents.photoConsent && client.consents.photos,
    outreach: offered,
    outreachConsent: client.consents.marketingConsent && offered,
    offered,
    archived: client.archived,
    canExport: can(role, "studio.clients.export"),
    bookings: db.bookings
      .filter((item) => item.clientId === client.id && item.organizationId === client.organizationId)
      .sort((left, right) => right.startsAt.localeCompare(left.startsAt))
      .map((item) => ({
        id: item.id,
        serviceName: db.services.find((service) => service.id === item.serviceId)?.name ?? item.serviceId,
        status: item.status,
        startsAt: item.startsAt,
      })),
    messages: db.bookings
      .filter((item) => item.clientId === client.id)
      .flatMap((item) => item.messages.map((message) => ({ id: message.id, body: message.body, at: message.at }))),
  };
}
