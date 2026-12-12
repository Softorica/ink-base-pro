"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { QueueBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useConsumeLot, useSession, useSessionAction, useSessionNotes } from "@/features/sessions/use-session";
import { ApiError } from "@/lib/api/client";
import type { SessionView } from "@/schemas/sessions";

export function SessionScreen({ id }: { id: string }) {
  const query = useSession(id);
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && (query.error.code === "FORBIDDEN" || query.error.code === "NOT_FOUND")) {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <SessionBody id={id} view={query.data} />;
}

function SessionBody({ id, view }: { id: string; view: SessionView }) {
  const t = useTranslations("sessions");
  const queue = useTranslations("reception");
  const action = useSessionAction(id);
  const [alert, setAlert] = useState("");
  const clock = useClock(view);
  const running = view.live && view.status === "running";
  const paused = view.live && view.status === "paused";
  const finished = view.live && view.status === "finished";
  function run(kind: "start" | "pause" | "resume" | "finish") {
    setAlert("");
    action.mutate(kind, { onError: (error) => setAlert(error instanceof ApiError ? error.message : queue("empty")) });
  }
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{view.clientName}</h1>
          <p className="text-sm text-muted-foreground">{t("artist")}: {view.artistName}</p>
        </div>
        <QueueBadge status={view.queueStatus} label={queue(view.queueStatus)} />
      </header>
      {alert ? <p role="alert" className="text-sm text-destructive">{alert}</p> : null}
      <p aria-label={t("timer")} className="font-mono text-2xl">{clock}</p>
      <div className="flex flex-wrap gap-2">
        {!view.startedAt && !finished ? <Button type="button" disabled={action.isPending} onClick={() => run("start")}>{t("start")}</Button> : null}
        {running ? <Button type="button" variant="outline" disabled={action.isPending} onClick={() => run("pause")}>{t("pause")}</Button> : null}
        {paused ? <Button type="button" variant="outline" disabled={action.isPending} onClick={() => run("resume")}>{t("resume")}</Button> : null}
        {running || paused ? <Button type="button" disabled={action.isPending} onClick={() => run("finish")}>{t("finish")}</Button> : null}
      </div>
      {view.consentVersion > 0 ? <p className="text-sm">{t("consent", { number: view.consentVersion })}</p> : null}
      <Times view={view} />
      <Notes id={id} view={view} />
      <LotUse id={id} view={view} />
      <Link href={`/calendar/${id}`} className="text-sm text-primary">{t("openBooking")}</Link>
    </div>
  );
}

function Times({ view }: { view: SessionView }) {
  const t = useTranslations("sessions");
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-3">
      <Item label={t("started")} value={view.startedAt} />
      <Item label={t("paused")} value={view.pausedAt} />
      <Item label={t("finished")} value={view.finishedAt} />
    </dl>
  );
}

function Item({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value ? value.slice(0, 16).replace("T", " ") : "—"}</dd>
    </div>
  );
}

function Notes({ id, view }: { id: string; view: SessionView }) {
  const t = useTranslations("sessions");
  const save = useSessionNotes(id);
  const [notes, setNotes] = useState(view.notes);
  const [materials, setMaterials] = useState(view.materials);
  const [draft, setDraft] = useState("");
  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ notes, materials });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="session-notes">{t("notes")}</Label>
        <textarea id="session-notes" className="h-20 w-full rounded-md border border-input bg-card px-2 py-2 text-sm" value={notes} onChange={(event) => setNotes(event.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="session-material">{t("materials")}</Label>
        <div className="flex gap-2">
          <Input id="session-material" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const next = draft.trim();
              if (next) {
                setMaterials((current) => [...current, next]);
                setDraft("");
              }
            }}
          >
            {t("addMaterial")}
          </Button>
        </div>
        <ul className="text-sm">{materials.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <Button type="submit" variant="outline" disabled={save.isPending}>{t("save")}</Button>
    </form>
  );
}

function LotUse({ id, view }: { id: string; view: SessionView }) {
  const t = useTranslations("sessions");
  const consume = useConsumeLot(id);
  const [lotId, setLotId] = useState(view.lots[0]?.id ?? "");
  const [units, setUnits] = useState("1");
  const message = consume.error instanceof ApiError ? consume.error.message : "";
  return (
    <form className="space-y-2" onSubmit={(event) => event.preventDefault()}>
      <Label htmlFor="session-lot">{t("lot")}</Label>
      <select id="session-lot" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={lotId} onChange={(event) => setLotId(event.target.value)}>
        {view.lots.map((lot) => <option key={lot.id} value={lot.id}>{`${lot.code} · ${lot.units}`}</option>)}
      </select>
      <Label htmlFor="session-lot-units">{t("units")}</Label>
      <Input id="session-lot-units" value={units} onChange={(event) => setUnits(event.target.value)} />
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <Button type="button" variant="outline" disabled={consume.isPending} onClick={() => consume.mutate({ lotId, units })}>{t("useLot")}</Button>
      <ul className="text-sm">{view.links.map((link) => <li key={`${link.lotId}-${link.units}`}>{`${link.code} · ${link.units}`}</li>)}</ul>
    </form>
  );
}

function useClock(view: SessionView) {
  const [now, setNow] = useState(() => Date.now());
  const running = view.live && view.status === "running" && !view.finishedAt;
  useEffect(() => {
    if (!running) {
      return;
    }
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  const end = view.finishedAt ? Date.parse(view.finishedAt) : view.pausedAt ? Date.parse(view.pausedAt) : now;
  const start = view.startedAt ? Date.parse(view.startedAt) : end;
  const ms = Math.max(0, end - start - view.pausedMs);
  const total = Math.floor(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
