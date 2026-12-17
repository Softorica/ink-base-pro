"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { QueueBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAssignStation, useCheckIn } from "@/features/reception/use-reception";
import type { ReceptionView } from "@/schemas/sessions";

type Arrival = ReceptionView["arrivals"][number];

export function ArrivalCard({ arrival, stations }: { arrival: Arrival; stations: string[] }) {
  const t = useTranslations("reception");
  const checkIn = useCheckIn();
  const assign = useAssignStation();
  const [station, setStation] = useState(arrival.station);
  const fieldId = `station-${arrival.bookingId}`;
  return (
    <article aria-label={arrival.clientName} className="space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">{arrival.clientName.slice(0, 1)}</span>
          <div>
            <h2 className="text-base font-semibold">{arrival.clientName}</h2>
            <p className="text-sm text-muted-foreground">{arrival.artistName}</p>
          </div>
        </div>
        <QueueBadge status={arrival.status} label={t(arrival.status)} />
      </div>
      {arrival.consent === "pending" ? <p className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">{t("consentPending")}</p> : null}
      {arrival.consent === "outdated" ? <p className="w-fit rounded-full bg-destructive/15 px-2.5 py-0.5 text-xs font-medium text-foreground">{t("consentOutdated")}</p> : null}
      {arrival.status === "expected" ? (
        <Button type="button" disabled={checkIn.isPending} onClick={() => checkIn.mutate(arrival.bookingId)}>
          {t("checkIn")}
        </Button>
      ) : null}
      <div className="flex flex-wrap items-end gap-2">
        <div className="space-y-1.5">
          <Label htmlFor={fieldId}>{t("station")}</Label>
          <select id={fieldId} className="h-9 rounded-lg border border-input bg-input px-2 text-sm" value={station} onChange={(event) => setStation(event.target.value)}>
            <option value="">{t("unassigned")}</option>
            {stations.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <Button type="button" variant="outline" disabled={assign.isPending} onClick={() => assign.mutate({ bookingId: arrival.bookingId, station })}>
          {t("assign")}
        </Button>
      </div>
    </article>
  );
}
