import { addCivilDays, dayLabel, instantDate, weekdayOf } from "@/lib/studio-dates";
import { db } from "@/mocks/db";

type Branch = (typeof db.branches)[number];

function minutesBetween(open: string, close: string) {
  const [openHour = 0, openMinute = 0] = open.split(":").map(Number);
  const [closeHour = 0, closeMinute = 0] = close.split(":").map(Number);
  return closeHour * 60 + closeMinute - (openHour * 60 + openMinute);
}

function onDay(date: string, branch: Branch, artistId: string | null) {
  return db.bookings.filter((item) => {
    if (item.organizationId !== branch.organizationId || item.branchId !== branch.id) {
      return false;
    }
    if (item.station === "Policy") {
      return false;
    }
    if (instantDate(item.startsAt, branch.timezone) !== date) {
      return false;
    }
    return artistId ? item.artistId === artistId : true;
  });
}

export function dayMetrics(date: string, branch: Branch, artistId: string | null) {
  const rows = onDay(date, branch, artistId);
  const hours = branch.hours[weekdayOf(date, branch.timezone)];
  const openMinutes = hours.closed ? 0 : minutesBetween(hours.open, hours.close);
  const active = rows.filter((item) => item.status !== "cancelled");
  const booked = active.reduce((total, item) => total + item.durationMinutes, 0);
  const revenueMinor = db.payments.reduce((total, item) => {
    if (item.organizationId !== branch.organizationId || item.branchId !== branch.id || item.status !== "verified" || item.createdOn !== date) {
      return total;
    }
    return total + item.amountMinor;
  }, 0);
  return {
    utilization: openMinutes === 0 ? null : Math.round((booked / openMinutes) * 100),
    revenueMinor,
    cancellations: rows.filter((item) => item.status === "cancelled").length,
  };
}

export function buildTrend(date: string, branch: Branch, artistId: string | null) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = addCivilDays(date, index - 6);
    return { date: day, label: dayLabel(day, branch.timezone), ...dayMetrics(day, branch, artistId) };
  });
}

export function buildBranchSeries(date: string, branches: Branch[]) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = addCivilDays(date, index - 6);
    const zone = branches[0]?.timezone ?? "UTC";
    return {
      date: day,
      label: dayLabel(day, zone),
      branches: branches.map((branch) => ({
        name: branch.name,
        bookings: onDay(day, branch, null).filter((item) => item.status !== "cancelled").length,
      })),
    };
  });
}
