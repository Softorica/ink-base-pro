import type { Permission } from "@/lib/permissions";
import { can } from "@/lib/permissions";
import { denied } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import { useSessionStore } from "@/stores/session-store";

export function portalClient(permission: Permission) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, permission)) {
    return denied();
  }
  const client = db.clients.find((item) => item.userId === session.userId && item.organizationId === session.organizationId);
  if (!client) {
    return denied();
  }
  return { session, client };
}

export function ownedBooking(clientId: string, id: string) {
  const booking = db.bookings.find((item) => item.id === id);
  if (!booking || booking.clientId !== clientId) {
    return denied();
  }
  return booking;
}

export function ownedProject(clientId: string, id: string) {
  const project = db.projects.find((item) => item.id === id);
  if (!project || project.clientId !== clientId) {
    return denied();
  }
  return project;
}
