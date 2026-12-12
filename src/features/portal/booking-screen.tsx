"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

import { usePortalMutation, usePortalQuery } from "./api";

type Slot = { time: string };
type Message = { id: string; body: string; author: string };
type Detail = {
  id: string;
  serviceName: string;
  artistName: string;
  startsAt: string;
  status: string;
  date: string;
  allowed: boolean;
  feeMinor: number;
  depositMinor: number;
  slots: Slot[];
  messages: Message[];
};

export function BookingScreen({ id }: { id: string }) {
  const t = useTranslations("portal");
  const [day, setDay] = useState("");
  const [note, setNote] = useState("");
  const [time, setTime] = useState("");
  const query = usePortalQuery<Detail>(["booking", id, day], `/portal/bookings/${id}?date=${day}`);
  const cancel = usePortalMutation<Detail>(`/portal/bookings/${id}/cancel`, ["booking", id, day]);
  const move = usePortalMutation<Detail>(`/portal/bookings/${id}/reschedule`, ["booking", id, day]);
  const send = usePortalMutation<Detail>(`/portal/bookings/${id}/messages`, ["booking", id, day]);
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const view = query.data;
  const alert = [cancel.error, move.error, send.error].find((item) => item instanceof ApiError);
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-xl font-semibold">{view.serviceName}</h1>
      <p>{view.artistName}</p>
      <p id="booking-status">{t(view.status)}</p>
      <p className="text-sm">{t("reference", { code: view.id })}</p>
      <p className="text-sm text-muted-foreground">{view.startsAt}</p>
      {alert instanceof ApiError ? <p role="alert" className="text-sm text-destructive">{alert.message}</p> : null}
      {view.allowed && view.feeMinor > 0 ? <p id="cancel-fee">{`${t("fee")} ${formatMinor(view.feeMinor, "USD")}`}</p> : null}
      {view.depositMinor > 0 ? <p>{`${t("lostDeposit")} ${formatMinor(view.depositMinor, "USD")}`}</p> : null}
      {view.allowed ? <Button type="button" disabled={cancel.isPending} onClick={() => cancel.mutate({})}>{t("confirmCancel")}</Button> : <p>{t("locked")}</p>}
      <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); move.mutate({ date: day || view.date, time }); }}>
        <Label htmlFor="visit-date">{t("date")}</Label>
        <Input id="visit-date" type="date" value={day || view.date} onChange={(event) => setDay(event.target.value)} />
        <div className="flex flex-wrap gap-2">
          {view.slots.map((slot) => (
            <label key={slot.time} className="text-sm"><input type="radio" name="slot" value={slot.time} onChange={() => setTime(slot.time)} /> {slot.time}</label>
          ))}
        </div>
        <Button type="submit" variant="outline" disabled={move.isPending || !time}>{t("reschedule")}</Button>
      </form>
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">{t("messages")}</h2>
        <ul>{view.messages.map((item) => <li key={item.id}>{`${item.author}: ${item.body}`}</li>)}</ul>
        <Label htmlFor="visit-message">{t("message")}</Label>
        <Input id="visit-message" value={note} onChange={(event) => setNote(event.target.value)} />
        <Button type="button" variant="outline" disabled={send.isPending} onClick={() => send.mutate({ body: note }, { onSuccess: () => setNote("") })}>{t("send")}</Button>
      </section>
    </div>
  );
}
