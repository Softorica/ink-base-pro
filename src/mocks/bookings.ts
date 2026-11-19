import type { Booking } from "@/schemas/entities";

export const bookings = [
  {
    id: "bkg_northline_1",
    organizationId: "org_northline",
    branchId: "br_northline",
    clientId: "cli_alex",
    serviceId: "svc_flash",
    artistId: "usr_maya",
    startsAt: "2026-11-20T15:00:00Z",
    durationMinutes: 60,
    status: "pending",
    version: 1,
  },
  {
    id: "bkg_harbor_1",
    organizationId: "org_harbor",
    branchId: "br_capitol",
    clientId: "cli_noah",
    serviceId: "svc_custom",
    artistId: "usr_avery",
    startsAt: "2026-11-21T19:00:00Z",
    durationMinutes: 180,
    status: "pending",
    version: 1,
  },
] as const satisfies readonly Booking[];
