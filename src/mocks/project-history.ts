import { personName, stamp } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import type { Booking } from "@/schemas/entities";

export function noteBookingChange(booking: Booking, actorId: string, reason: string, previousArtistId: string) {
  const artistNote = previousArtistId === booking.artistId ? "" : ` Artist changed from ${personName(previousArtistId)} to ${personName(booking.artistId)}.`;
  const at = stamp();
  for (const project of db.projects) {
    if (project.organizationId !== booking.organizationId) {
      continue;
    }
    if (!project.sessions.some((session) => session.bookingId === booking.id)) {
      continue;
    }
    project.history.push({ at, actorId, reason: `Booking rescheduled. ${reason}${artistNote}` });
  }
}
