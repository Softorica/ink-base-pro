"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import { BOOKING_STATIONS, BOOKING_STATUSES } from "@/lib/constants/booking";
import { Label } from "@/components/ui/label";
import type { CalendarView } from "@/schemas/calendar";

const fieldClass = "h-9 w-full rounded-md border border-input bg-card px-2 text-sm";

export function CalendarFilters({
  view,
  artistId,
  station,
  status,
  onArtist,
  onStation,
  onStatus,
}: {
  view: CalendarView;
  artistId: string;
  station: string;
  status: string;
  onArtist: (value: string) => void;
  onStation: (value: string) => void;
  onStatus: (value: string) => void;
}) {
  const t = useTranslations("calendar");
  const labels = useTranslations("dashboard.status");
  const stations = [...new Set([...BOOKING_STATIONS, ...view.bookings.map((item) => item.station)])];

  return (
    <div className="flex flex-wrap items-end gap-3">
      <Filter id="artist-filter" label={t("artist")} value={artistId} onChange={onArtist}>
        {view.artists.length > 1 ? <option value="">{t("allArtists")}</option> : null}
        {view.artists.map((artist) => (
          <option key={artist.id} value={artist.id}>
            {artist.name}
          </option>
        ))}
      </Filter>
      <Filter id="station-filter" label={t("station")} value={station} onChange={onStation}>
        <option value="">{t("allStations")}</option>
        {stations.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </Filter>
      <Filter id="status-filter" label={t("status")} value={status} onChange={onStatus}>
        <option value="">{t("allStatuses")}</option>
        {BOOKING_STATUSES.map((item) => (
          <option key={item} value={item}>
            {labels(item)}
          </option>
        ))}
      </Filter>
    </div>
  );
}

function Filter({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs tracking-wide uppercase">{label}</Label>
      <select id={id} className={fieldClass} value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </div>
  );
}
