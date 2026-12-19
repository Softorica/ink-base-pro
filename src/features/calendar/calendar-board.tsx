"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

import { InitialAvatar } from "@/components/shared/initial-avatar";
import { CalendarAside } from "@/features/calendar/calendar-aside";
import "./calendar.css";
import { CalendarGrid } from "@/features/calendar/calendar-grid";
import type { CalendarMode } from "@/features/calendar/calendar-params";
import { closureCovers } from "@/lib/branch-status";
import { addCivilDays, dayLabel, weekdayOf } from "@/lib/studio-dates";
import type { BranchHours } from "@/schemas/branch";
import type { CalendarBooking, CalendarView } from "@/schemas/calendar";

const GRID = { day: "timeGridDay", week: "timeGridWeek", agenda: "listWeek" } as const;

export function CalendarBoard({
  view,
  bookings,
  mode,
  date,
  returnQuery,
  onMode,
  onDate,
  onClosed,
}: {
  view: CalendarView;
  bookings: CalendarBooking[];
  mode: CalendarMode;
  date: string;
  returnQuery: string;
  onMode: (mode: CalendarMode) => void;
  onDate: (date: string) => void;
  onClosed: () => void;
}) {
  const t = useTranslations("calendar");
  const lanes = useRef<HTMLDivElement>(null);
  const step = mode === "day" ? 1 : 7;
  const artists = view.artists;

  useEffect(() => {
    const root = lanes.current;
    if (!root || mode !== "day") {
      return;
    }
    const timer = window.setTimeout(() => {
      const nodes = [...root.querySelectorAll<HTMLElement>(".fc-scroller")];
      const sync = (event: Event) => {
        const source = event.target as HTMLElement;
        for (const node of nodes) {
          if (node !== source) {
            node.scrollTop = source.scrollTop;
          }
        }
      };
      nodes.forEach((node) => node.addEventListener("scroll", sync));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [mode, date, artists, bookings]);

  return (
    <div className="studio-calendar space-y-3 rounded-md border border-border bg-card p-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button type="button" className="fc-button" onClick={() => onDate(addCivilDays(date, -step))}>
            {mode === "day" ? t("previousDay") : t("previousWeek")}
          </button>
          <button type="button" className="fc-button" onClick={() => onDate(view.suggestedDate)}>
            {t("today")}
          </button>
          <button type="button" className="fc-button" onClick={() => onDate(addCivilDays(date, step))}>
            {mode === "day" ? t("nextDay") : t("nextWeek")}
          </button>
        </div>
        <h2 className="text-xl font-semibold tracking-tight">{titleFor(date, mode)}</h2>
        <div className="cal-pills">
          {(["day", "week", "agenda"] as const).map((item) => (
            <button key={item} type="button" className="fc-button" aria-pressed={mode === item} data-active={mode === item} onClick={() => onMode(item)}>
              {t(item)}
            </button>
          ))}
        </div>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <CalendarAside date={date} bookings={bookings} timeZone={view.timezone} onDate={onDate} />
      <div className="min-w-0 space-y-3">
      {mode === "agenda" ? null : <DayStrip date={date} mode={mode} hours={view.hours} closures={view.closures} onClosed={onClosed} />}
      {mode === "day" ? (
        <div ref={lanes} className="artist-lanes flex gap-3 overflow-x-auto" role="region" aria-label={t("lanes")}>
          {artists.map((artist) => (
            <section key={artist.id} className="lane min-w-56 flex-1">
              <div className="mb-2 flex items-center gap-2">
                <InitialAvatar name={artist.name} size="sm" />
                <h3 className="text-sm font-semibold">{artist.name}</h3>
              </div>
              <CalendarGrid
                view={view}
                bookings={bookings.filter((item) => item.artistId === artist.id)}
                date={date}
                mode={GRID.day}
                returnQuery={returnQuery}
                onClosed={onClosed}
              />
            </section>
          ))}
        </div>
      ) : (
        <CalendarGrid view={view} bookings={bookings} date={date} mode={GRID[mode]} returnQuery={returnQuery} onClosed={onClosed} />
      )}
      </div>
      </div>
    </div>
  );
}

function titleFor(date: string, mode: CalendarMode) {
  if (mode === "day") {
    return dayLabel(date, "UTC");
  }
  const start = weekStart(date);
  return `${dayLabel(start, "UTC")} – ${dayLabel(addCivilDays(start, 6), "UTC")}`;
}

function weekStart(date: string) {
  return addCivilDays(date, -new Date(`${date}T12:00:00Z`).getUTCDay());
}

function DayStrip({
  date,
  mode,
  hours,
  closures,
  onClosed,
}: {
  date: string;
  mode: CalendarMode;
  hours: BranchHours;
  closures: { from: string; to: string }[];
  onClosed: () => void;
}) {
  const start = mode === "day" ? date : weekStart(date);
  const count = mode === "day" ? 1 : 7;
  const days = Array.from({ length: count }, (_, index) => addCivilDays(start, index));
  return (
    <div className="grid grid-cols-7 gap-1">
      {days.map((day) => {
        const closed = hours[weekdayOf(day, "UTC")].closed || closureCovers(closures, day);
        return (
          <button
            key={day}
            type="button"
            className={`rounded-full border px-1 py-1 text-xs ${day === date ? "border-primary bg-primary text-primary-foreground" : closed ? "border-border bg-muted text-foreground" : "border-border bg-background"}`}
            onClick={() => {
              if (closed) {
                onClosed();
              }
            }}
          >
            <span className="block">{dayLabel(day, "UTC")}</span>
            {closed ? <span className="block font-semibold">Closed</span> : null}
          </button>
        );
      })}
    </div>
  );
}
