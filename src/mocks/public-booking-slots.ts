import { branchIsBookable, closureCovers } from "@/lib/branch-status";
import { artistOnLeave, branchOffered } from "@/mocks/eligibility-write";
import { formatMinor } from "@/lib/money";
import { cancellationCopy, visitChangeTerms } from "@/mocks/cancellation-policy";
import { visitWindow } from "@/lib/booking-window";
import { atLocalTime, instantDate, weekdayOf } from "@/lib/studio-dates";
import { artistsFor, conflict, failure, personName, suggestedDate } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import { tenderSettings } from "@/mocks/tender-settings";
import { offeredArtistIds } from "@/mocks/profile-api";
import type { ApiErrorBody } from "@/schemas/common";
import type { Booking, Service } from "@/schemas/entities";

export function publishedStudio(slug: string) {
  const profile = db.profiles.find((item) => item.slug === slug && item.published);
  return profile ? db.organizations.find((item) => item.id === profile.organizationId) ?? null : null;
}

function depositMinor(service: Service) {
  if (service.depositPolicy === "percentage") {
    return Math.round((service.price.amountMinor * service.depositPercent) / 100);
  }
  if (service.depositPolicy === "fixed") {
    return service.deposit?.amountMinor ?? 0;
  }
  return 0;
}

function hoursFor(branch: (typeof db.branches)[number], serviceId: string, artistId: string) {
  const cell = db.eligibility.find((item) => item.serviceId === serviceId && item.branchId === branch.id && item.userId === artistId);
  if (!cell) {
    return branch.hours;
  }
  if (!cell.eligible) {
    return null;
  }
  return Object.fromEntries(
    Object.entries(branch.hours).map(([day, spec]) => [day, spec.closed ? spec : { closed: false, open: cell.open, close: cell.close }]),
  ) as typeof branch.hours;
}

function localTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}

export function openSlots(branch: (typeof db.branches)[number], service: Service, artistId: string, date: string) {
  if (!branchIsBookable(branch.status) || !branchOffered(branch.id) || closureCovers(branch.closures, date) || artistOnLeave(artistId, date)) {
    return [];
  }
  const hours = hoursFor(branch, service.id, artistId);
  const offered = offeredArtistIds(branch.id, service.id, artistsFor(branch));
  if (!hours || !offered.includes(artistId)) {
    return [];
  }
  const spec = hours[weekdayOf(date, branch.timezone)];
  if (spec.closed) {
    return [];
  }
  const [openHour = 0, openMinute = 0] = spec.open.split(":").map(Number);
  const [closeHour = 0, closeMinute = 0] = spec.close.split(":").map(Number);
  const slots: { date: string; time: string }[] = [];
  for (let minute = openHour * 60 + openMinute; minute + service.durationMinutes <= closeHour * 60 + closeMinute; minute += 30) {
    const time = `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
    if (!visitWindow(date, time, service.durationMinutes, hours, branch.timezone, service.bufferMinutes, service.bufferMinutes, service.noticeHours)) {
      continue;
    }
    const startsAt = atLocalTime(date, time, branch.timezone);
    const taken = conflict({ id: "new", artistId, branchId: branch.id, station: "Guest", startsAt, durationMinutes: service.durationMinutes });
    if (!taken) {
      slots.push({ date, time });
    }
  }
  return slots;
}

export function presentHold(booking: Booking): { data: unknown } | { error: ApiErrorBody } {
  const branch = db.branches.find((item) => item.id === booking.branchId);
  const service = db.services.find((item) => item.id === booking.serviceId);
  const client = db.clients.find((item) => item.id === booking.clientId);
  if (!branch || !service || !client) {
    return failure("NOT_FOUND", "That studio was not found.", { slug: ["Unknown slug"] });
  }
  const expired = booking.status === "hold" && Boolean(booking.holdExpiresAt) && Date.parse(booking.holdExpiresAt ?? "") <= Date.now();
  return {
    data: {
      id: booking.id,
      status: booking.status,
      depositStatus: booking.depositStatus,
      depositLabel: formatMinor(depositMinor(service), service.price.currency),
      policy: cancellationCopy(booking, branch.appointmentPolicy),
      ...visitChangeTerms(booking),
      expiresAt: booking.holdExpiresAt,
      expired,
      serviceName: service.name,
      artistName: personName(booking.artistId),
      branchName: branch.name,
      date: instantDate(booking.startsAt, branch.timezone),
      time: localTime(booking.startsAt, branch.timezone),
      contactName: client.displayName,
      tenders: tenderSettings(booking.organizationId),
    },
  };
}

export function bookingFor(slug: string, id: string) {
  const organization = publishedStudio(slug);
  const booking = db.bookings.find((item) => item.id === id);
  if (!organization || !booking || booking.organizationId !== organization.id) {
    return null;
  }
  return booking;
}

export function listAvailability(organizationId: string, query: URLSearchParams): { data: unknown } {
  const services = db.services.filter((item) => item.organizationId === organizationId && item.visibility === "published");
  const branches = db.branches.filter((item) => item.organizationId === organizationId && branchIsBookable(item.status) && branchOffered(item.id));
  const service = services.find((item) => item.id === query.get("serviceId")) ?? null;
  const artists = new Map<string, { id: string; name: string; branchIds: string[] }>();
  if (service) {
    for (const branch of branches) {
      for (const artistId of offeredArtistIds(branch.id, service.id, artistsFor(branch))) {
        const current = artists.get(artistId) ?? { id: artistId, name: personName(artistId), branchIds: [] };
        current.branchIds.push(branch.id);
        artists.set(artistId, current);
      }
    }
  }
  const branch = branches.find((item) => item.id === query.get("branchId")) ?? null;
  const date = query.get("date") || (branch ? suggestedDate(branch) : "");
  const slots = service && branch && query.get("artistId") ? openSlots(branch, service, query.get("artistId") ?? "", date) : [];
  return {
    data: {
      services: services.map((item) => ({
        id: item.id,
        name: item.name,
        durationMinutes: item.durationMinutes,
        depositLabel: formatMinor(depositMinor(item), item.price.currency),
      })),
      artists: [...artists.values()],
      branches: branches.map((item) => ({ id: item.id, name: item.name })),
      slots,
      date,
    },
  };
}
