"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { BookingForm } from "@/features/calendar/booking-form";
import { CalendarBoard } from "@/features/calendar/calendar-board";
import { CalendarFilters } from "@/features/calendar/calendar-filters";
import { useCalendar } from "@/features/calendar/use-calendar";
import { WaitlistPanel } from "@/features/calendar/waitlist-panel";
import { ApiError } from "@/lib/api/client";

export function CalendarScreen() {
  const t = useTranslations("calendar");
  const [artistId, setArtistId] = useState("");
  const [station, setStation] = useState("");
  const [status, setStatus] = useState("");
  const [creating, setCreating] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [notice, setNotice] = useState("");
  const query = useCalendar(artistId);

  const bookings = useMemo(() => {
    return (query.data?.bookings ?? []).filter((item) => (!station || item.station === station) && (!status || item.status === status));
  }, [query.data, station, status]);

  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const view = query.data;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => setWaiting(true)}>
            {t("addWaitlist")}
          </Button>
          <Button type="button" onClick={() => setCreating(true)}>
            {t("newBooking")}
          </Button>
        </div>
      </header>
      <CalendarFilters
        view={view}
        artistId={artistId}
        station={station}
        status={status}
        onArtist={setArtistId}
        onStation={setStation}
        onStatus={setStatus}
      />
      {notice ? (
        <p role="alert" className="text-sm text-destructive">
          {notice}
        </p>
      ) : null}
      {creating ? <BookingForm view={view} onClose={() => setCreating(false)} /> : null}
      {waiting ? <WaitlistPanel view={view} onClose={() => setWaiting(false)} /> : null}
      <CalendarBoard view={{ ...view, bookings }} bookings={bookings} onClosed={() => setNotice(t("closedSlot"))} />
    </div>
  );
}
