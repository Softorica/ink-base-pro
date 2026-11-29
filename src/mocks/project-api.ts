import { can } from "@/lib/permissions";
import { artistsFor, denied, failure, personName, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { addComment, addVersion, approveVersion } from "@/mocks/project-designs";
import { MAX_REFERENCE_BYTES, projectFieldErrors, projectInputSchema, projectSchema, type Project } from "@/schemas/projects";
import { useSessionStore } from "@/stores/session-store";

export function handleProjects(path: string, method: string, body: unknown) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.projects")) {
    return denied();
  }
  const url = new URL(path, "http://mock.local");
  const id = url.pathname.split("/")[2] ?? "";
  const action = url.pathname.split("/")[3] ?? "";
  if (method === "GET" && url.pathname === "/projects") {
    return list(session, url.searchParams);
  }
  if (method === "POST" && url.pathname === "/projects") {
    return create(session, body);
  }
  const project = db.projects.find((item) => item.id === id);
  if (!project || !canSee(project, session)) {
    return project && project.organizationId !== session.organizationId ? denied() : project ? denied() : failure("NOT_FOUND", "That project was not found.", { id: ["Unknown id"] });
  }
  if (method === "GET" && action === "shared") {
    return { data: shared(project) };
  }
  if (method === "GET" && !action) {
    return { data: present(project) };
  }
  if (method === "POST" && action === "sessions") {
    return linkSession(project, body, session.userId);
  }
  if (method === "POST" && action === "versions") {
    const result = addVersion(project, body, session.userId);
    return "error" in result ? result : { data: present(project) };
  }
  if (method === "POST" && action === "approval-request") {
    project.status = "awaiting_client_approval";
    project.history.push({ at: stamp(), actorId: session.userId, reason: "Approval requested." });
    saveMockRecords();
    return { data: present(project) };
  }
  if (method === "POST" && action === "approve") {
    const result = approveVersion(project, body, true);
    return "error" in result ? result : { data: present(project) };
  }
  if (method === "POST" && action === "comments") {
    const result = addComment(project, body, session.userId);
    return "error" in result ? result : { data: present(project) };
  }
  if (method === "POST" && action === "references") {
    return addReference(project, body, session.userId);
  }
  return failure("NOT_FOUND", "That project was not found.", { id: ["Unknown id"] });
}

function list(session: ReturnType<typeof useSessionStore.getState>, query: URLSearchParams) {
  const search = (query.get("search") ?? "").trim().toLowerCase();
  const status = query.get("status") ?? "";
  const artist = query.get("artist") ?? "";
  const clientId = query.get("clientId") ?? "";
  const projects = db.projects
    .filter((item) => canSee(item, session))
    .filter((item) => !clientId || item.clientId === clientId)
    .filter((item) => !status || item.status === status)
    .filter((item) => !artist || item.artistId === artist)
    .filter((item) => {
      const client = clientName(item.clientId);
      return !search || `${client} ${item.style} ${item.placement}`.toLowerCase().includes(search);
    })
    .map(summary);
  return { data: { projects, clients: orgClients(session.organizationId), artists: orgArtists(session.organizationId) } };
}

function create(session: ReturnType<typeof useSessionStore.getState>, body: unknown) {
  const parsed = projectInputSchema.safeParse(body);
  if (!parsed.success) {
    return failure("VALIDATION", "Check the highlighted fields.", { form: ["invalid"] });
  }
  const fields = projectFieldErrors(parsed.data);
  if (Object.keys(fields).length > 0) {
    return failure("VALIDATION", "Check the highlighted fields.", fields);
  }
  const client = db.clients.find((item) => item.id === parsed.data.clientId && item.organizationId === session.organizationId && !item.archived);
  if (!client) {
    return failure("VALIDATION", "Choose a client.", { clientId: ["clientRequired"] });
  }
  const project = projectSchema.parse({
    id: `prj_${crypto.randomUUID().slice(0, 8)}`,
    organizationId: session.organizationId,
    clientId: client.id,
    artistId: session.userId,
    style: parsed.data.style.trim(),
    size: parsed.data.size.trim(),
    placement: parsed.data.placement.trim(),
    estimateMinor: Number(parsed.data.estimate.trim()) * 100,
    currency: "USD",
    status: "planning",
    history: [{ at: stamp(), actorId: session.userId, reason: "Project created." }],
  });
  db.projects.push(project);
  saveMockRecords();
  return { data: { id: project.id } };
}

function linkSession(project: Project, body: unknown, actorId: string) {
  const bookingId = typeof body === "object" && body && "bookingId" in body ? String(body.bookingId) : "";
  const booking = db.bookings.find((item) => item.id === bookingId && item.organizationId === project.organizationId);
  if (!booking || booking.clientId !== project.clientId) {
    return failure("VALIDATION", "Choose a booking for this client.", { bookingId: ["invalid"] });
  }
  if (project.sessions.some((item) => item.bookingId === booking.id)) {
    return { data: present(project) };
  }
  project.sessions.push({ id: `ses_${crypto.randomUUID().slice(0, 8)}`, bookingId: booking.id });
  project.history.push({ at: stamp(), actorId, reason: "Session added." });
  saveMockRecords();
  return { data: present(project) };
}

function addReference(project: Project, body: unknown, actorId: string) {
  const name = typeof body === "object" && body && "name" in body ? String(body.name).trim() : "";
  const size = typeof body === "object" && body && "size" in body ? Number(body.size) : 0;
  const shared = Boolean(typeof body === "object" && body && "shared" in body && body.shared);
  if (!name) {
    return failure("VALIDATION", "Choose an image.", { name: ["required"] });
  }
  if (!Number.isInteger(size) || size > MAX_REFERENCE_BYTES) {
    return failure("VALIDATION", "Each file must be 10 MB or smaller.", { size: ["fileTooLarge"] });
  }
  project.references.push({ id: `ref_${crypto.randomUUID().slice(0, 8)}`, name, size, shared });
  project.history.push({ at: stamp(), actorId, reason: `Reference ${name} added.` });
  saveMockRecords();
  return { data: present(project) };
}

function canSee(project: Project, session: { organizationId: string; role: string; userId: string }) {
  if (project.organizationId !== session.organizationId) {
    return false;
  }
  return session.role !== "artist" || project.artistId === session.userId;
}

function shared(project: Project) {
  return {
    designs: project.designs.filter((item) => item.shared),
    references: project.references.filter((item) => item.shared),
  };
}

function present(project: Project) {
  const view = shared(project);
  return {
    ...project,
    clientName: clientName(project.clientId),
    artistName: personName(project.artistId),
    sessions: project.sessions.map((session) => {
      const booking = db.bookings.find((item) => item.id === session.bookingId);
      return { ...session, startsAt: booking?.startsAt ?? "", status: booking?.status ?? "" };
    }),
    history: project.history.map((entry) => ({ ...entry, actorName: actorName(entry.actorId) })),
    sharedDesigns: view.designs,
    sharedReferences: view.references,
  };
}

function summary(project: Project) {
  const upcoming = project.sessions
    .map((session) => db.bookings.find((item) => item.id === session.bookingId)?.startsAt ?? "")
    .filter((item) => item && Date.parse(item) >= Date.now())
    .sort()[0] ?? "";
  return {
    id: project.id,
    clientId: project.clientId,
    clientName: clientName(project.clientId),
    style: project.style,
    placement: project.placement,
    size: project.size,
    status: project.status,
    artistId: project.artistId,
    artistName: personName(project.artistId),
    nextSession: upcoming,
  };
}

function clientName(id: string) {
  return db.clients.find((item) => item.id === id)?.displayName ?? id;
}

function actorName(id: string) {
  return db.clients.find((item) => item.id === id)?.displayName ?? personName(id);
}

function orgClients(organizationId: string) {
  return db.clients
    .filter((item) => item.organizationId === organizationId && !item.archived)
    .map((item) => ({ id: item.id, name: item.displayName }));
}

function orgArtists(organizationId: string) {
  const branches = db.branches.filter((item) => item.organizationId === organizationId);
  const artists = branches.flatMap((branch) => artistsFor(branch));
  return artists.filter((artist, index) => artists.findIndex((item) => item.id === artist.id) === index);
}
