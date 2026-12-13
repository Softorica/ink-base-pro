import type { BookingStatus } from "@/lib/constants/booking";
import { depositAmountCents } from "@/lib/deposit";
import { anchorDay, atLocalTime, historyDays, openDays } from "@/lib/studio-dates";
import { branches } from "@/mocks/branches";
import { services } from "@/mocks/services";
import { extraHistoryIds } from "@/mocks/clients";
import { receptionArrivals } from "@/mocks/reception-arrivals";
import type { Booking } from "@/schemas/entities";
import type { BranchHours } from "@/schemas/branch";

type Slot = {
  clientId: string;
  artistId: string;
  branchId: string;
  durationMinutes: number;
  status: BookingStatus;
  time: string;
};

function booking(
  id: string,
  organizationId: string,
  serviceId: string,
  slot: Slot,
  day: string,
  timeZone: string,
): Booking {
  return {
    id,
    organizationId,
    branchId: slot.branchId,
    clientId: slot.clientId,
    serviceId,
    artistId: slot.artistId,
    startsAt: atLocalTime(day, slot.time, branches.find((branch) => branch.id === slot.branchId)?.timezone ?? timeZone),
    durationMinutes: slot.durationMinutes,
    status: slot.status,
    notes: "",
    station: "Chair 1",
    depositStatus: "pending",
    depositAmountCents: depositAmountCents(services.find((item) => item.id === serviceId) ?? { price: { amountMinor: 0 } }),
    holdExpiresAt: null,
    history: [],
    messages: [],
    version: 1,
  };
}

function place(
  prefix: string,
  organizationId: string,
  serviceId: string,
  timeZone: string,
  hours: BranchHours,
  anchorSlots: Slot[],
  otherSlots: Slot[],
  now: Date,
): Booking[] {
  const days = openDays(hours, timeZone, now);
  const anchor = anchorDay(hours, timeZone, now);
  const others = days.filter((day) => day !== anchor);
  const anchored = anchorSlots.map((slot, index) =>
    booking(`${prefix}_${index + 1}`, organizationId, serviceId, slot, anchor, timeZone),
  );
  const rest =
    others.length === 0
      ? []
      : otherSlots.map((slot, index) =>
          booking(
            `${prefix}_${anchorSlots.length + index + 1}`,
            organizationId,
            serviceId,
            slot,
            others[index % others.length] ?? anchor,
            timeZone,
          ),
        );
  return [...anchored, ...rest];
}

function history(
  prefix: string,
  organizationId: string,
  serviceId: string,
  timeZone: string,
  hours: BranchHours,
  slots: Slot[],
  now: Date,
): Booking[] {
  return historyDays(hours, timeZone, now).map((day, index) => {
    const slot = slots[index % slots.length];
    if (!slot) {
      return null;
    }
    return booking(
      `${prefix}_h${index + 1}`,
      organizationId,
      serviceId,
      { ...slot, status: index % 4 === 0 ? "cancelled" : "confirmed" },
      day,
      timeZone,
    );
  }).filter((item): item is Booking => item !== null);
}

const maya = "usr_maya";
const northlineAnchor: Slot[] = [
  { clientId: "cli_alex", artistId: maya, branchId: "br_northline", durationMinutes: 60, status: "pending", time: "10:00" },
  { clientId: "cli_juniper", artistId: maya, branchId: "br_northline", durationMinutes: 90, status: "confirmed", time: "12:00" },
  { clientId: "cli_miles", artistId: maya, branchId: "br_northline", durationMinutes: 60, status: "cancelled", time: "15:00" },
];
const northlineOther: Slot[] = [
  { clientId: "cli_sloane", artistId: maya, branchId: "br_northline", durationMinutes: 120, status: "confirmed", time: "11:00" },
  { clientId: "cli_alex", artistId: maya, branchId: "br_northline", durationMinutes: 60, status: "pending", time: "13:00" },
  { clientId: "cli_juniper", artistId: maya, branchId: "br_northline", durationMinutes: 60, status: "confirmed", time: "11:00" },
  { clientId: "cli_miles", artistId: maya, branchId: "br_northline", durationMinutes: 90, status: "confirmed", time: "14:00" },
  { clientId: "cli_sloane", artistId: maya, branchId: "br_northline", durationMinutes: 60, status: "pending", time: "11:00" },
  { clientId: "cli_alex", artistId: maya, branchId: "br_northline", durationMinutes: 120, status: "confirmed", time: "13:00" },
  { clientId: "cli_juniper", artistId: maya, branchId: "br_northline", durationMinutes: 60, status: "cancelled", time: "11:00" },
];

const harborAnchor: Slot[] = [
  { clientId: "cli_noah", artistId: "usr_avery", branchId: "br_ballard", durationMinutes: 120, status: "confirmed", time: "10:00" },
  { clientId: "cli_harper", artistId: "usr_rowan", branchId: "br_ballard", durationMinutes: 90, status: "pending", time: "12:30" },
  { clientId: "cli_eden", artistId: "usr_casey", branchId: "br_capitol", durationMinutes: 180, status: "confirmed", time: "11:00" },
];
const harborOther: Slot[] = [
  { clientId: "cli_kai", artistId: "usr_avery", branchId: "br_ballard", durationMinutes: 60, status: "pending", time: "11:00" },
  { clientId: "cli_noah", artistId: "usr_casey", branchId: "br_capitol", durationMinutes: 60, status: "cancelled", time: "14:00" },
  { clientId: "cli_harper", artistId: "usr_casey", branchId: "br_capitol", durationMinutes: 120, status: "confirmed", time: "11:00" },
  { clientId: "cli_eden", artistId: "usr_rowan", branchId: "br_ballard", durationMinutes: 90, status: "confirmed", time: "13:00" },
  { clientId: "cli_kai", artistId: "usr_rowan", branchId: "br_ballard", durationMinutes: 60, status: "pending", time: "11:00" },
  { clientId: "cli_noah", artistId: "usr_avery", branchId: "br_ballard", durationMinutes: 180, status: "confirmed", time: "13:00" },
  { clientId: "cli_eden", artistId: "usr_avery", branchId: "br_ballard", durationMinutes: 60, status: "confirmed", time: "11:00" },
];

export function createBookings(now = new Date()): Booking[] {
  const northline = branches.find((branch) => branch.id === "br_northline");
  const harbor = branches.find((branch) => branch.id === "br_capitol");
  if (!northline || !harbor) {
    return [];
  }
  const scheduled = [
    ...place("bkg_nl", "org_northline", "svc_flash", northline.timezone, northline.hours, northlineAnchor, northlineOther, now),
    ...history("bkg_nl", "org_northline", "svc_flash", northline.timezone, northline.hours, northlineOther, now),
    ...place("bkg_hb", "org_harbor", "svc_custom", harbor.timezone, harbor.hours, harborAnchor, harborOther, now),
    ...history("bkg_hb", "org_harbor", "svc_custom", harbor.timezone, harbor.hours, harborOther, now),
    ...pastVisits("bkg_nlp", "org_northline", "svc_flash", northline, "usr_maya", extraHistoryIds("org_northline"), now),
    ...pastVisits("bkg_hbp", "org_harbor", "svc_custom", harbor, "usr_casey", extraHistoryIds("org_harbor"), now),
    ...guestConfirmation(harbor, now),
    ...receptionArrivals(now),
  ];
  return [
    ...scheduled,
    ...policyVisits(scheduled, northline, "nl", "cli_alex", "usr_maya", "svc_flash"),
    ...policyVisits(scheduled, harbor, "hb", "cli_noah", "usr_jordan", "svc_custom"),
  ];
}

function openStart(existing: Booking[], artistId: string, startMs: number, minutes: number) {
  let start = startMs;
  for (let step = 0; step < 48; step += 1) {
    const blocked = existing.some((item) => {
      if (item.artistId !== artistId || item.status === "cancelled") {
        return false;
      }
      const other = Date.parse(item.startsAt);
      return other < start + minutes * 60_000 && start < other + item.durationMinutes * 60_000;
    });
    if (!blocked) {
      return start;
    }
    start += 15 * 60_000;
  }
  return start;
}

function policyVisits(
  existing: Booking[],
  branch: (typeof branches)[number],
  prefix: string,
  clientId: string,
  artistId: string,
  serviceId: string,
): Booking[] {
  return [
    policyVisit(existing, `bkg_${prefix}_soon`, branch, clientId, artistId, serviceId, 20, "verified", 5000),
    policyVisit(existing, `bkg_${prefix}_later`, branch, clientId, artistId, serviceId, 120, "pending", 0),
  ];
}

function policyVisit(
  existing: Booking[],
  id: string,
  branch: (typeof branches)[number],
  clientId: string,
  artistId: string,
  serviceId: string,
  hours: number,
  depositStatus: "verified" | "pending",
  depositAmountCents: number,
): Booking {
  const start = openStart(existing, artistId, Date.now() + hours * 3_600_000, 30);
  return {
    id,
    organizationId: branch.organizationId,
    branchId: branch.id,
    clientId,
    serviceId,
    artistId,
    startsAt: new Date(start).toISOString().replace(/\.\d{3}Z$/, "Z"),
    durationMinutes: 30,
    status: "confirmed",
    notes: "",
    station: "Policy",
    depositStatus,
    depositAmountCents,
    holdExpiresAt: null,
    history: [],
    messages: [],
    version: 1,
  };
}

function pastVisits(
  prefix: string,
  organizationId: string,
  serviceId: string,
  branch: (typeof branches)[number],
  artistId: string,
  clientIds: string[],
  now: Date,
): Booking[] {
  const days = historyDays(branch.hours, branch.timezone, now);
  return clientIds.flatMap((clientId, index) => {
    const day = days[index];
    if (!day) {
      return [];
    }
    return [
      booking(prefix + "_" + String(index + 1), organizationId, serviceId, {
        clientId,
        artistId,
        branchId: branch.id,
        durationMinutes: 60,
        status: "confirmed",
        time: "16:00",
      }, day, branch.timezone),
    ];
  });
}

function guestConfirmation(harbor: (typeof branches)[number], now: Date): Booking[] {
  const day = anchorDay(harbor.hours, harbor.timezone, now);
  return [
    {
      id: "bkg_pub_hold",
      organizationId: harbor.organizationId,
      branchId: harbor.id,
      clientId: "cli_noah",
      serviceId: "svc_custom",
      artistId: "usr_jordan",
      startsAt: atLocalTime(day, "17:00", harbor.timezone),
      durationMinutes: 30,
      status: "confirmed",
      notes: "",
      station: "Guest",
      depositStatus: "verified",
      depositAmountCents: depositAmountCents(services.find((item) => item.id === "svc_custom") ?? { price: { amountMinor: 0 } }),
      holdExpiresAt: null,
      history: [],
      messages: [],
      version: 1,
    },
  ];
}

export const bookings = createBookings().map((item) =>
  item.id === "bkg_nl_h1" || item.id === "bkg_hb_h1" ? { ...item, depositStatus: "verified" as const } : item,
);
