"use client";

import { useRouter } from "next/navigation";
import type { EventContentArg, EventDropArg, EventMountArg } from "@fullcalendar/core";
import type { DateClickArg } from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";

import { businessHours, toCalendarEvent } from "@/features/calendar/calendar-events";
import { useMoveBooking } from "@/features/calendar/use-calendar";
import { STATUS_COLORS } from "@/lib/constants/status-colors";
import type { BookingStatus } from "@/lib/constants/booking";
import { ApiError } from "@/lib/api/client";
import { visitFits, weekdayOf, withinHours } from "@/lib/studio-dates";
import type { CalendarBooking, CalendarView } from "@/schemas/calendar";

type GridProps = {
  view: CalendarView;
  bookings: CalendarBooking[];
  date: string;
  mode: "timeGridDay" | "timeGridWeek" | "listWeek";
  returnQuery: string;
  onClosed: () => void;
};

export function CalendarGrid({ view, bookings, date, mode, returnQuery, onClosed }: GridProps) {
  const router = useRouter();
  const move = useMoveBooking();
  const events = bookings.map((item) => toCalendarEvent(item, view.timezone));

  async function onDrop(info: EventDropArg) {
    const start = info.event.start;
    const minutes = Number(info.event.extendedProps.durationMinutes ?? 60);
    if (!start) {
      info.revert();
      return;
    }
    const stamp = start.toISOString();
    const day = stamp.slice(0, 10);
    const time = stamp.slice(11, 16);
    if (!visitFits(day, time, minutes, view.hours, "UTC")) {
      info.revert();
      onClosed();
      return;
    }
    try {
      await move.mutateAsync({
        id: info.event.id,
        input: { date: day, time, reason: "Moved on the calendar" },
      });
    } catch (error) {
      info.revert();
      if (error instanceof ApiError && error.code === "CLOSED") {
        onClosed();
      }
    }
  }

  function onDateClick(info: DateClickArg) {
    const stamp = info.date.toISOString();
    if (!withinHours(stamp.slice(0, 10), stamp.slice(11, 16), view.hours, "UTC")) {
      onClosed();
    }
  }

  return (
    <FullCalendar
      key={`${mode}-${date}-${bookings.map((item) => item.id).join("-")}`}
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
      initialView={mode}
      initialDate={date}
      timeZone="UTC"
      headerToolbar={false}
      businessHours={businessHours(view.hours)}
      slotMinTime="09:00:00"
      slotMaxTime="19:00:00"
      allDaySlot={false}
      nowIndicator
      editable
      height={640}
      events={events}
      eventDrop={onDrop}
      dateClick={onDateClick}
      eventContent={renderEvent}
      eventDidMount={paintEvent}
      dayHeaderContent={(arg) => {
        const iso = arg.date.toISOString().slice(0, 10);
        const closed = view.hours[weekdayOf(iso, "UTC")].closed;
        return (
          <span>
            {arg.text}
            {closed ? <span className="block text-xs font-semibold">Closed</span> : null}
          </span>
        );
      }}
      eventClick={(info) => {
        const target = info.jsEvent.target;
        if (target instanceof Element && target.closest("[data-client-link]")) {
          return;
        }
        info.jsEvent.preventDefault();
        const query = returnQuery ? `?${returnQuery}` : "";
        router.push(`/calendar/${info.event.id}${query}`);
      }}
    />
  );
}

function paintEvent(info: EventMountArg) {
  const status = info.event.extendedProps.status as BookingStatus | undefined;
  if (!status) {
    return;
  }
  const colors = STATUS_COLORS[status];
  info.el.style.backgroundColor = colors.background;
  info.el.style.color = colors.color;
}

function renderEvent(arg: EventContentArg) {
  const client = String(arg.event.extendedProps.clientName ?? arg.event.title);
  const clientId = String(arg.event.extendedProps.clientId ?? "");
  const service = String(arg.event.extendedProps.serviceName ?? "");
  const hold = arg.event.extendedProps.holdLabel as string | null;
  const time = arg.event.start ? arg.event.start.toISOString().slice(11, 16) : "";
  return (
    <span className="block overflow-hidden leading-tight">
      <span className="block text-[10px] font-medium">{time}</span>
      {clientId ? (
        <a className="block truncate text-xs font-semibold underline" href={`/clients/${clientId}`} data-client-link onClick={(event) => event.stopPropagation()}>
          {client}
        </a>
      ) : (
        <span className="block truncate text-xs font-semibold">{client}</span>
      )}
      <span className="block truncate text-[10px]">{service}</span>
      {hold ? <span className="block text-[10px]">Hold until {hold}</span> : null}
    </span>
  );
}
