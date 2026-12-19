import type { EventInput } from "@fullcalendar/core";

import { wallClockIso } from "@/lib/studio-dates";
import type { BranchHours, Weekday } from "@/schemas/branch";
import type { CalendarBooking } from "@/schemas/calendar";

const FC_DAY: Record<Weekday, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };

export function businessHours(hours: BranchHours) {
  return (Object.keys(FC_DAY) as Weekday[]).flatMap((day) => {
    const spec = hours[day];
    if (spec.closed) {
      return [];
    }
    return [{ daysOfWeek: [FC_DAY[day]], startTime: spec.open, endTime: spec.close }];
  });
}

export function toCalendarEvent(item: CalendarBooking, timeZone: string): EventInput {
  const start = wallClockIso(item.startsAt, timeZone);
  const end = new Date(start);
  end.setUTCMinutes(end.getUTCMinutes() + item.durationMinutes);
  return {
    id: item.id,
    title: item.clientName,
    start,
    end: end.toISOString().replace(/\.\d{3}Z$/, "Z"),
    url: `/calendar/${item.id}`,
    classNames: [`status-${item.status}`],
    extendedProps: {
      status: item.status,
      clientId: item.clientId,
      clientName: item.clientName,
      serviceName: item.serviceName,
      artistName: item.artistName,
      durationMinutes: item.durationMinutes,
      holdLabel: item.holdExpiresAt ? wallClockIso(item.holdExpiresAt, timeZone).slice(11, 16) : null,
    },
  };
}
