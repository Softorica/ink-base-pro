import type { BranchHours } from "@/schemas/branch";
import { atLocalTime, visitFits, weekdayOf } from "@/lib/studio-dates";

export function visitWindow(
  date: string,
  time: string,
  minutes: number,
  hours: BranchHours,
  timeZone: string,
  before: number,
  after: number,
  noticeHours: number,
  now = Date.now(),
) {
  if (!visitFits(date, time, minutes + after, hours, timeZone)) {
    return false;
  }
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const spec = hours[weekdayOf(date, timeZone)];
  const [openHour = 0, openMinute = 0] = spec.open.split(":").map(Number);
  if (hour * 60 + minute < openHour * 60 + openMinute + before) {
    return false;
  }
  if (noticeHours > 0 && Date.parse(atLocalTime(date, time, timeZone)) < now + noticeHours * 3_600_000) {
    return false;
  }
  return true;
}
