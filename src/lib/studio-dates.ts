import type { BranchHours, Weekday } from "@/schemas/branch";

const WEEKDAY: Record<string, Weekday> = {
  Sun: "sun",
  Mon: "mon",
  Tue: "tue",
  Wed: "wed",
  Thu: "thu",
  Fri: "fri",
  Sat: "sat",
};

export function addCivilDays(iso: string, days: number) {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function civilToday(timeZone: string, now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function weekdayOf(iso: string, timeZone: string): Weekday {
  const label = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(
    new Date(`${iso}T12:00:00Z`),
  );
  return WEEKDAY[label] ?? "mon";
}

export function instantDate(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export function dayLabel(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone, month: "short", day: "numeric" }).format(
    new Date(`${iso}T12:00:00Z`),
  );
}

function openBetween(hours: BranchHours, timeZone: string, now: Date, from: number, to: number) {
  const today = civilToday(timeZone, now);
  const days: string[] = [];
  for (let offset = from; offset <= to; offset += 1) {
    const date = addCivilDays(today, offset);
    if (!hours[weekdayOf(date, timeZone)].closed) {
      days.push(date);
    }
  }
  return days;
}

export function openDays(hours: BranchHours, timeZone: string, now = new Date()) {
  return openBetween(hours, timeZone, now, -2, 6);
}

export function historyDays(hours: BranchHours, timeZone: string, now = new Date()) {
  return openBetween(hours, timeZone, now, -28, -3);
}

export function anchorDay(hours: BranchHours, timeZone: string, now = new Date()) {
  const today = civilToday(timeZone, now);
  const days = openDays(hours, timeZone, now);
  return days.find((day) => day >= today) ?? today;
}

export function nextOpenDay(hours: BranchHours, timeZone: string, from: string) {
  for (let step = 1; step <= 14; step += 1) {
    const date = addCivilDays(from, step);
    if (!hours[weekdayOf(date, timeZone)].closed) {
      return date;
    }
  }
  return null;
}

export function withinHours(isoDate: string, time: string, hours: BranchHours, timeZone: string) {
  const spec = hours[weekdayOf(isoDate, timeZone)];
  if (spec.closed) {
    return false;
  }
  return time >= spec.open && time < spec.close;
}

export function visitFits(isoDate: string, time: string, minutes: number, hours: BranchHours, timeZone: string) {
  if (!withinHours(isoDate, time, hours, timeZone)) {
    return false;
  }
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const [closeHour = 0, closeMinute = 0] = hours[weekdayOf(isoDate, timeZone)].close.split(":").map(Number);
  return hour * 60 + minute + minutes <= closeHour * 60 + closeMinute;
}

export function wallClockIso(iso: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(iso));
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${read("year")}-${read("month")}-${read("day")}T${read("hour")}:${read("minute")}:00Z`;
}

export function atLocalTime(isoDate: string, time: string, timeZone: string) {
  const guess = new Date(`${isoDate}T${time}:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(guess);
  const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value ?? "0");
  const shown = Date.UTC(read("year"), read("month") - 1, read("day"), read("hour"), read("minute"));
  return new Date(guess.getTime() - (shown - guess.getTime())).toISOString().replace(/\.\d{3}Z$/, "Z");
}
