"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { BookingForm } from "@/features/calendar/booking-form";
import { CalendarBoard } from "@/features/calendar/calendar-board";
import { CalendarFilters } from "@/features/calendar/calendar-filters";
import { useCalendarParams } from "@/features/calendar/calendar-params";
import { useCalendar } from "@/features/calendar/use-calendar";
import { WaitlistPanel } from "@/features/calendar/waitlist-panel";
import { ApiError } from "@/lib/api/client";

export function CalendarScreen() {
  const t = useTranslations("calendar");
  const queryState = useCalendarParams();
  const [creating, setCreating] = useState(queryState.prefill);
  const [waiting, setWaiting] = useState(false);
  const [notice, setNotice] = useState("");
  const newBookingRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!creating && !waiting) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setCreating(false);
      setWaiting(false);
      newBookingRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [creating, waiting]);
  const query = useCalendar(queryState.artistId);
  const bookings = useMemo(() => {
    return (query.data?.bookings ?? []).filter(
      (item) => (!queryState.station || item.station === queryState.station) && (!queryState.status || item.status === queryState.status),
    );
  }, [query.data, queryState.station, queryState.status]);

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
  const date = queryState.date || view.suggestedDate;

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("title")}
        description={t("summary")}
        actions={
          <div className="flex flex-wrap items-end gap-3">
            <CalendarFilters
              view={view}
              artistId={queryState.artistId}
              station={queryState.station}
              status={queryState.status}
              onArtist={(artist) => queryState.replace({ artist })}
              onStation={(station) => queryState.replace({ station })}
              onStatus={(status) => queryState.replace({ status })}
            />
            <Button type="button" variant="outline" onClick={() => setWaiting(true)}>{t("addWaitlist")}</Button>
            <Button ref={newBookingRef} type="button" onClick={() => setCreating(true)}>{t("newBooking")}</Button>
          </div>
        }
      />
      {notice ? <p role="alert" className="text-sm text-destructive">{notice}</p> : null}
      {creating ? (
        <BookingForm
          view={view}
          initial={
            queryState.prefill
              ? {
                  clientId: queryState.clientId,
                  serviceId: queryState.serviceId,
                  artistId: queryState.bookArtist,
                  date,
                  time: queryState.bookTime || "16:30",
                  station: "Chair 1",
                  notes: "",
                  waitlistId: queryState.waitlistId,
                }
              : undefined
          }
          onClose={() => setCreating(false)}
        />
      ) : null}
      {waiting ? <WaitlistPanel view={view} onClose={() => setWaiting(false)} /> : null}
      <CalendarBoard
        view={{ ...view, bookings }}
        bookings={bookings}
        mode={queryState.view}
        date={date}
        returnQuery={queryState.returnQuery}
        onMode={(mode) => queryState.replace({ view: mode === "week" ? "" : mode })}
        onDate={(next) => queryState.replace({ date: next })}
        onClosed={() => setNotice(t("closedSlot"))}
      />
    </div>
  );
}
