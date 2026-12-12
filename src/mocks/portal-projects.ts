import { can } from "@/lib/permissions";
import { db } from "@/mocks/db";
import { addComment, approveVersion } from "@/mocks/project-designs";

import { ownedProject, portalClient } from "./portal-access";

function summary(project: (typeof db.projects)[number]) {
  return {
    id: project.id,
    style: project.style,
    placement: project.placement,
    status: project.status,
  };
}

export function listProjects() {
  const access = portalClient("client.projects");
  if ("error" in access) {
    return access;
  }
  return { data: { projects: db.projects.filter((item) => item.clientId === access.client.id).map(summary) } };
}

export function projectDetail(id: string) {
  const access = portalClient("client.projects");
  if ("error" in access) {
    return access;
  }
  const project = ownedProject(access.client.id, id);
  if ("error" in project) {
    return project;
  }
  return {
    data: {
      ...summary(project),
      size: project.size,
      milestones: project.milestones,
      sessions: project.sessions.map((item) => {
        const booking = db.bookings.find((row) => row.id === item.bookingId);
        return { id: item.id, startsAt: booking?.startsAt ?? "", status: booking?.status ?? "" };
      }),
      designs: project.designs.filter((item) => item.shared).map((item) => ({ id: item.id, number: item.number, notes: item.notes, hash: item.hash })),
    },
  };
}

export function approveDesign(id: string, body: unknown) {
  const access = portalClient("client.artwork.approve");
  if ("error" in access) {
    return access;
  }
  const project = ownedProject(access.client.id, id);
  if ("error" in project) {
    return project;
  }
  const versionId = body && typeof body === "object" && "versionId" in body ? String(body.versionId) : "";
  const result = approveVersion(project, { versionId, asClient: true }, can(access.session.role, "client.artwork.approve"));
  if ("error" in result) {
    return result;
  }
  return projectDetail(id);
}

export function requestChanges(id: string, body: unknown) {
  const access = portalClient("client.projects");
  if ("error" in access) {
    return access;
  }
  const project = ownedProject(access.client.id, id);
  if ("error" in project) {
    return project;
  }
  const text = body && typeof body === "object" && "body" in body ? String(body.body).trim() : "";
  const versionId = body && typeof body === "object" && "versionId" in body ? String(body.versionId) : "";
  const result = addComment(project, { designId: versionId, body: text }, access.session.userId);
  if ("error" in result) {
    return result;
  }
  return projectDetail(id);
}
