"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cancelBooking, confirmBooking, holdBooking, markNoShow, rescheduleBooking } from "@/features/bookings/api";
import { ApiError } from "@/lib/api/client";
import { wallClockIso } from "@/lib/studio-dates";
import type { BookingDetail, SlotOffer } from "@/schemas/calendar";
import { useMutation } from "@tanstack/react-query";

export function BookingActions({
  booking,
  onChanged,
  onOffers,
}: {
  booking: BookingDetail;
  onChanged: () => void;
  onOffers: (offers: SlotOffer[]) => void;
}) {
  const t = useTranslations("calendar");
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
      onOffers(next.offers);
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
    <>
      {alert ? <p role="alert" className="text-sm text-destructive">{alert}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={booking.status !== "pending" || confirm.isPending} onClick={() => confirm.mutate(undefined, { onError: showError })}>{t("confirm")}</Button>
        <Button type="button" variant="outline" disabled={booking.status !== "pending" || hold.isPending} onClick={() => hold.mutate(undefined, { onError: showError })}>{t("hold")}</Button>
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
          <select id="move-artist" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={artistId} onChange={(event) => setArtistId(event.target.value)}>
            {booking.artists.map((artist) => (
              <option key={artist.id} value={artist.id}>{artist.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="move-reason">{t("reason")}</Label>
          <Input id="move-reason" value={reason} onChange={(event) => setReason(event.target.value)} required />
        </div>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" value="reschedule" variant="outline" disabled={move.isPending}>{t("reschedule")}</Button>
          <Button type="submit" value="cancel" variant="outline" disabled={cancel.isPending || booking.status === "cancelled"}>{t("cancel")}</Button>
          <Button type="submit" value="no-show" variant="outline" disabled={noShow.isPending || booking.status !== "confirmed" || !booking.past}>{t("noShow")}</Button>
        </div>
      </form>
    </>
  );
}
