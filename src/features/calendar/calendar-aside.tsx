"use client";

import { useTranslations } from "next-intl";

import { STATUS_COLORS } from "@/lib/constants/status-colors";
import { addCivilDays } from "@/lib/studio-dates";
import type { CalendarBooking } from "@/schemas/calendar";

export function CalendarAside({ date, bookings, timeZone, onDate }: { date: string; bookings: CalendarBooking[]; timeZone: string; onDate: (date: string) => void }) {
  const t = useTranslations("calendar");
  const upcoming = [...bookings].sort((a, b) => a.startsAt.localeCompare(b.startsAt)).filter((item) => civil(item.startsAt, timeZone) >= date).slice(0, 5);
  return (
    <aside className="space-y-4">
      <MiniMonth date={date} onDate={onDate} />
      <div>
        <h3 className="mb-2 text-sm font-semibold">{t("upcoming")}</h3>
        {upcoming.length === 0 ? <p className="text-xs text-muted-foreground">{t("nothingScheduled")}</p> : null}
        <div className="space-y-2">
          {upcoming.map((item) => (
            <div key={item.id} className="flex items-start gap-2 text-sm">
              <span className="mt-1 size-2 shrink-0 rounded-full" style={{ background: STATUS_COLORS[item.status].background }} />
              <span className="min-w-0">
                <span className="block truncate text-xs text-muted-foreground">{`${clock(item.startsAt, timeZone)} · ${item.serviceName}`}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

function MiniMonth({ date, onDate }: { date: string; onDate: (date: string) => void }) {
  const t = useTranslations("calendar");
  const [year, month] = date.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const pad = first.getUTCDay();
  const title = first.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  const cells = [...Array(pad).fill(""), ...Array.from({ length: days }, (_, index) => String(index + 1).padStart(2, "0"))];
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wide">
        <button type="button" className="rounded-md px-2 py-1 hover:bg-muted" onClick={() => onDate(shiftMonth(date, -1))} aria-label={t("previousMonth")}>‹</button>
        <span>{title.toUpperCase()}</span>
        <button type="button" className="rounded-md px-2 py-1 hover:bg-muted" onClick={() => onDate(shiftMonth(date, 1))} aria-label={t("nextMonth")}>›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span key={`${day}${index}`}>{day}</span>)}
        {cells.map((day, index) => {
          const iso = day ? `${date.slice(0, 8)}${day}` : "";
          const selected = iso === date;
          return day ? (
            <button key={iso} type="button" className={`rounded-full py-1 ${selected ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`} onClick={() => onDate(iso)}>
              {Number(day)}
            </button>
          ) : <span key={`pad-${index}`} />;
        })}
      </div>
    </div>
  );
}

function civil(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}

function clock(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}

function shiftMonth(date: string, delta: number) {
  const [year, month] = date.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1 + delta, 1));
  return addCivilDays(next.toISOString().slice(0, 10), 0);
}
