"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { PaymentBadge, StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cancelBooking, confirmBooking, fetchBooking, holdBooking, markNoShow, rescheduleBooking } from "@/features/bookings/api";
import { ApiError } from "@/lib/api/client";
import { wallClockIso } from "@/lib/studio-dates";
import type { BookingDetail } from "@/schemas/calendar";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function BookingDetailScreen({ id }: { id: string }) {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["booking", id], queryFn: () => fetchBooking(id) });
  const refresh = () => {
    void client.invalidateQueries({ queryKey: ["booking", id] });
    void client.invalidateQueries({ queryKey: ["calendar"] });
  };

  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && (query.error.code === "FORBIDDEN" || query.error.code === "NOT_FOUND")) {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  return <Detail booking={query.data} onChanged={refresh} />;
}

function Detail({ booking, onChanged }: { booking: BookingDetail; onChanged: () => void }) {
  const t = useTranslations("calendar");
  const status = useTranslations("dashboard.status");
  const stamp = wallClockIso(booking.startsAt, booking.timezone).replace("T", " ").replace(":00Z", "");
  const [reason, setReason] = useState("");
  const [date, setDate] = useState(stamp.slice(0, 10));
  const [time, setTime] = useState(stamp.slice(11, 16));
  const [artistId, setArtistId] = useState(booking.artistId);
  const [alert, setAlert] = useState("");
  const confirm = useMutation({ mutationFn: () => confirmBooking(booking.id), onSuccess: onChanged });
  const hold = useMutation({ mutationFn: () => holdBooking(booking.id), onSuccess: onChanged });
  const cancel = useMutation({
    mutationFn: () => cancelBooking(booking.id, reason),
    onSuccess: (next) => {
      setAlert("");
      toast.success(t("cancelled"));
      if (next.offerClient) {
        toast(t("offer", { client: next.offerClient }));
      }
      onChanged();
    },
  });
  const noShow = useMutation({
    mutationFn: () => markNoShow(booking.id, reason),
    onSuccess: () => {
      setAlert("");
      onChanged();
    },
  });
  const move = useMutation({
    mutationFn: () => rescheduleBooking(booking.id, { date, time, reason, artistId }),
    onSuccess: () => {
      setAlert("");
      toast.success(t("moved"));
      onChanged();
    },
  });

  function showError(error: unknown) {
    setAlert(error instanceof ApiError ? error.message : t("conflict"));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/calendar" className="text-sm text-primary">
        {t("back")}
      </Link>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{booking.clientName}</h1>
          <p className="text-sm text-muted-foreground">{t("detail")}</p>
        </div>
        <StatusBadge status={booking.status} label={status(booking.status)} />
      </header>
      {alert ? (
        <p role="alert" className="text-sm text-destructive">
          {alert}
        </p>
      ) : null}
      <dl className="grid gap-3 rounded-md border border-border bg-card p-4 text-sm sm:grid-cols-2">
        <Item label={t("service")} value={booking.serviceName} />
        <Item label={t("artist")} value={booking.artistName} />
        <Item label={t("station")} value={booking.station} />
        <div>
          <dt className="text-muted-foreground">{t("time")}</dt>
          <dd data-testid="booking-time">{stamp}</dd>
        </div>
        <Item label={t("notes")} value={booking.notes || "—"} />
        {booking.holdExpiresAt ? (
          <Item label={t("holdUntil")} value={wallClockIso(booking.holdExpiresAt, booking.timezone).slice(0, 16).replace("T", " ")} />
        ) : null}
        <div>
          <dt className="text-muted-foreground">{t("deposit")}</dt>
          <dd>
            <PaymentBadge status={booking.depositStatus} label={t(`payment.${booking.depositStatus}`)} />
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={booking.status !== "pending" || confirm.isPending} onClick={() => confirm.mutate(undefined, { onError: showError })}>
          {t("confirm")}
        </Button>
        <Button type="button" variant="outline" disabled={booking.status !== "pending" || hold.isPending} onClick={() => hold.mutate(undefined, { onError: showError })}>
          {t("hold")}
        </Button>
      </div>
      <form
        className="grid gap-3 rounded-md border border-border p-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
          const run = action === "cancel" ? cancel : action === "no-show" ? noShow : move;
          run.mutate(undefined, { onError: showError });
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="move-date">{t("date")}</Label>
          <Input id="move-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="move-time">{t("time")}</Label>
          <Input id="move-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="move-artist">{t("artist")}</Label>
          <select
            id="move-artist"
            className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm"
            value={artistId}
            onChange={(event) => setArtistId(event.target.value)}
          >
            {booking.artists.map((artist) => (
              <option key={artist.id} value={artist.id}>
                {artist.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="move-reason">{t("reason")}</Label>
          <Input id="move-reason" value={reason} onChange={(event) => setReason(event.target.value)} required />
        </div>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" value="reschedule" variant="outline" disabled={move.isPending}>
            {t("reschedule")}
          </Button>
          <Button type="submit" value="cancel" variant="outline" disabled={cancel.isPending || booking.status === "cancelled"}>
            {t("cancel")}
          </Button>
          <Button type="submit" value="no-show" variant="outline" disabled={noShow.isPending || booking.status !== "confirmed" || !booking.past}>
            {t("noShow")}
          </Button>
        </div>
      </form>
      <section>
        <h2 className="mb-2 text-base font-semibold">{t("history")}</h2>
        {booking.history.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noHistory")}</p>
        ) : (
          <ol className="space-y-2 text-sm">
            {booking.history.map((entry) => (
              <li key={`${entry.at}-${entry.action}`} className="rounded-md border border-border px-3 py-2">
                {t(`actions.${entry.action}`)} · {entry.actorName}
                {entry.reason ? ` · ${entry.reason}` : ""}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
