import { artistsFor, personName } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import type { Project } from "@/schemas/projects";

export function clientName(id: string) {
  return db.clients.find((item) => item.id === id)?.displayName ?? id;
}

export function actorName(id: string) {
  return db.clients.find((item) => item.id === id)?.displayName ?? personName(id);
}

export function orgClients(organizationId: string) {
  return db.clients
    .filter((item) => item.organizationId === organizationId && !item.archived)
    .map((item) => ({ id: item.id, name: item.displayName }));
}

export function orgArtists(organizationId: string) {
  const branches = db.branches.filter((item) => item.organizationId === organizationId);
  const artists = branches.flatMap((branch) => artistsFor(branch));
  return artists.filter((artist, index) => artists.findIndex((item) => item.id === artist.id) === index);
}

export function summary(project: Project) {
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
