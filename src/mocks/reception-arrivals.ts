import { depositAmountCents } from "@/lib/deposit";
import { anchorDay, atLocalTime, civilToday } from "@/lib/studio-dates";
import { services } from "@/mocks/services";
import { branches } from "@/mocks/branches";
import type { Booking } from "@/schemas/entities";

function arrival(
  id: string,
  organizationId: string,
  branchId: string,
  clientId: string,
  artistId: string,
  serviceId: string,
  day: string,
  time: string,
  station: string,
  timeZone: string,
): Booking {
  return {
    id,
    organizationId,
    branchId,
    clientId,
    serviceId,
    artistId,
    startsAt: atLocalTime(day, time, timeZone),
    durationMinutes: 30,
    status: "confirmed",
    notes: "",
    station,
    depositStatus: "pending",
    depositAmountCents: depositAmountCents(services.find((item) => item.id === serviceId) ?? { price: { amountMinor: 0 } }),
    holdExpiresAt: null,
    history: [],
    messages: [],
    version: 1,
  };
}

export function receptionArrivals(now = new Date()): Booking[] {
  const northline = branches.find((branch) => branch.id === "br_northline");
  const capitol = branches.find((branch) => branch.id === "br_capitol");
  const ballard = branches.find((branch) => branch.id === "br_ballard");
  if (!northline || !capitol || !ballard) {
    return [];
  }
  const austin = anchorDay(northline.hours, northline.timezone, now);
  const seattle = civilToday(capitol.timezone, now);
  return [
    arrival("bkg_rx_nl_1", "org_northline", northline.id, "cli_alex", "usr_maya", "svc_flash", austin, "16:00", "Chair 1", northline.timezone),
    arrival("bkg_rx_nl_2", "org_northline", northline.id, "cli_juniper", "usr_maya", "svc_flash", austin, "16:40", "Chair 2", northline.timezone),
    arrival("bkg_rx_check", "org_harbor", capitol.id, "cli_kai", "usr_casey", "svc_custom", seattle, "15:30", "Chair 1", capitol.timezone),
    arrival("bkg_rx_forms", "org_harbor", capitol.id, "cli_eden", "usr_casey", "svc_custom", seattle, "17:15", "Chair 2", capitol.timezone),
    arrival("bkg_rx_station", "org_harbor", ballard.id, "cli_noah", "usr_avery", "svc_custom", seattle, "16:00", "", ballard.timezone),
    arrival("bkg_rx_consent", "org_harbor", ballard.id, "cli_noah", "usr_avery", "svc_custom", seattle, "16:40", "Chair 2", ballard.timezone),
    arrival("bkg_rx_ready", "org_harbor", ballard.id, "cli_noah", "usr_avery", "svc_custom", seattle, "17:15", "Chair 1", ballard.timezone),
  ];
}
