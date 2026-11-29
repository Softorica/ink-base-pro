import { failure, stamp } from "@/mocks/booking-access";
import { saveMockRecords } from "@/mocks/db";
import { mockVersionHash, type Project, type ProjectDesign } from "@/schemas/projects";

export function addVersion(project: Project, body: unknown, actorId: string) {
  const notes = text(body, "notes");
  const shared = flag(body, "shared");
  if (!notes) {
    return failure("VALIDATION", "Enter version notes.", { notes: ["notesRequired"] });
  }
  const number = project.designs.reduce((max, item) => Math.max(max, item.number), 0) + 1;
  const design: ProjectDesign = {
    id: `dsn_${crypto.randomUUID().slice(0, 8)}`,
    number,
    hash: mockVersionHash(project.id, number, notes),
    notes,
    shared,
    comments: [],
  };
  project.designs.push(design);
  project.history.push({ at: stamp(), actorId, reason: `Version ${number} added.` });
  saveMockRecords();
  return { data: design.id };
}

export function approveVersion(project: Project, body: unknown, allowed: boolean) {
  const asClient = flag(body, "asClient");
  if (!allowed || !asClient) {
    return failure("FORBIDDEN", "You do not have access.", {});
  }
  const versionId = text(body, "versionId");
  const design = project.designs.find((item) => item.id === versionId);
  const latest = project.designs.reduce((max, item) => Math.max(max, item.number), 0);
  if (!design || design.number !== latest) {
    return failure("VALIDATION", "approval from stale version", { versionId: ["stale"] });
  }
  if (!design.shared) {
    return failure("VALIDATION", "That design is not shared with the client.", { versionId: ["shared"] });
  }
  if (project.approval?.versionId === design.id) {
    saveMockRecords();
    return { data: project.approval };
  }
  const at = stamp();
  project.approval = { versionId: design.id, hash: design.hash, approverId: project.clientId, at };
  project.status = "approved";
  project.history.push({ at, actorId: project.clientId, reason: `Approved ${design.hash}.` });
  saveMockRecords();
  return { data: project.approval };
}

export function addComment(project: Project, body: unknown, actorId: string) {
  const design = project.designs.find((item) => item.id === text(body, "designId"));
  const message = text(body, "body");
  if (!design || !message) {
    return failure("VALIDATION", "Enter a comment.", { body: ["commentRequired"] });
  }
  design.comments.push({ id: `cmt_${crypto.randomUUID().slice(0, 8)}`, at: stamp(), authorId: actorId, body: message });
  saveMockRecords();
  return { data: design.id };
}

function text(body: unknown, key: string) {
  return typeof body === "object" && body && key in body ? String((body as Record<string, unknown>)[key]).trim() : "";
}

function flag(body: unknown, key: string) {
  return Boolean(typeof body === "object" && body && key in body && (body as Record<string, unknown>)[key]);
}
