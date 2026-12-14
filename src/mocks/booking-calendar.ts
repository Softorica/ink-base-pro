import { access, artistsFor, personName, present, suggestedDate } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import { offeredArtistIds } from "@/mocks/profile-api";
import { calendarSchema } from "@/schemas/calendar";

export function calendarView(branchId: string, artistId: string) {
  const gate = access(branchId);
  if ("error" in gate) {
    return gate;
  }
  const { session, branch, artistOnly } = gate;
  const artistFilter = artistOnly ? session.userId : artistId;
  const artists = artistsFor(branch);
  const bookings = db.bookings
    .filter((item) => item.branchId === branch.id && (!artistFilter || item.artistId === artistFilter))
    .map(present);
  const services = db.services.filter((item) => item.organizationId === branch.organizationId && item.visibility === "published");
  return {
    data: calendarSchema.parse({
      timezone: branch.timezone,
      suggestedDate: suggestedDate(branch),
      hours: branch.hours,
      closures: branch.closures,
      artists: artistOnly ? artists.filter((item) => item.id === session.userId) : artists,
      clients: db.clients
        .filter((item) => item.organizationId === branch.organizationId && !item.archived)
        .map((item) => ({ id: item.id, name: item.displayName })),
      services: services.map((item) => ({ id: item.id, name: item.name, durationMinutes: item.durationMinutes })),
      offers: services.map((item) => ({ serviceId: item.id, artistIds: offeredArtistIds(branch.id, item.id, artists) })),
      bookings,
      waitlist: db.waitlist
        .filter((item) => item.branchId === branch.id)
        .map((item) => ({
          id: item.id,
          clientId: item.clientId,
          clientName: db.clients.find((client) => client.id === item.clientId)?.displayName ?? item.clientId,
          serviceId: item.serviceId,
          serviceName: db.services.find((service) => service.id === item.serviceId)?.name ?? item.serviceId,
          artistId: item.artistId,
          artistName: item.artistId ? personName(item.artistId) : null,
          from: item.from,
          to: item.to,
          status: item.status,
        })),
    }),
  };
}
