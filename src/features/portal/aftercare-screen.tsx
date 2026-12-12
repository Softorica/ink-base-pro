"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";

import { usePortalMutation, usePortalQuery } from "./api";

type RecordView = {
  id: string;
  planName: string;
  guidance: string;
  photosAllowed: boolean;
  repeat: boolean;
  slug: string;
  followUps: { offset: number; dueOn: string; done: boolean }[];
  journal: { id: string; body: string }[];
  photos: { id: string; name: string; size: number }[];
};

export function PortalAftercare() {
  const t = useTranslations("portal");
  const query = usePortalQuery<{ records: RecordView[] }>(["aftercare"], "/portal/aftercare");
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">{t("aftercare")}</h1>
      {query.data.records.length === 0 ? <EmptyState title={t("aftercare")} description={t("noCare")} /> : query.data.records.map((record) => <CareCard key={record.id} record={record} />)}
    </div>
  );
}

function CareCard({ record }: { record: RecordView }) {
  const t = useTranslations("portal");
  const [note, setNote] = useState("");
  const [touch, setTouch] = useState("");
  const [preview, setPreview] = useState("");
  const journal = usePortalMutation<{ records: RecordView[] }>(`/portal/aftercare/${record.id}/journal`, ["aftercare"]);
  const photo = usePortalMutation<{ records: RecordView[] }>(`/portal/aftercare/${record.id}/photo`, ["aftercare"]);
  const request = usePortalMutation<{ records: RecordView[] }>(`/portal/aftercare/${record.id}/touch-up`, ["aftercare"]);

  function onPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setPreview(URL.createObjectURL(file));
    photo.mutate({ name: file.name, size: file.size });
  }

  return (
    <article className="space-y-3">
      <h2 className="text-sm font-semibold">{record.planName}</h2>
      <p className="text-sm">{`${t("advice")} ${record.guidance}`}</p>
      <ul className="text-sm">
        {record.followUps.map((item) => (
          <li key={item.offset}>{`${t("due")} ${item.dueOn} · ${item.done ? t("done") : t("followUps")}`}</li>
        ))}
      </ul>
      <ul className="text-sm">{record.journal.map((item) => <li key={item.id}>{item.body}</li>)}</ul>
      <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); journal.mutate({ body: note }); }}>
        <Label htmlFor={`journal-${record.id}`}>{t("journal")}</Label>
        <textarea id={`journal-${record.id}`} className="min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={note} onChange={(event) => setNote(event.target.value)} />
        <Button type="submit">{t("update")}</Button>
      </form>
      {record.photosAllowed ? (
        <div className="space-y-2">
          <Label htmlFor="care-photo">{t("photo")}</Label>
          <input id="care-photo" type="file" accept="image/*" onChange={onPhoto} />
          {preview ? <div role="img" aria-label={t("photo")} className="h-40 max-w-full bg-contain bg-left bg-no-repeat" style={{ backgroundImage: `url("${preview}")` }} /> : null}
          <ul className="text-sm text-muted-foreground">{record.photos.map((item) => <li key={item.id}>{`${item.name} · ${item.size}`}</li>)}</ul>
        </div>
      ) : null}
      <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); request.mutate({ body: touch }); }}>
        <Label htmlFor={`touch-${record.id}`}>{t("touchBody")}</Label>
        <textarea id={`touch-${record.id}`} className="min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={touch} onChange={(event) => setTouch(event.target.value)} />
        <Button type="submit" disabled={request.isPending}>{t("touchUp")}</Button>
        {request.isSuccess ? <p className="text-sm">{t("touchSaved")}</p> : null}
      </form>
      {record.repeat ? <Link href={`/public/studios/${record.slug}/book`} className="text-sm text-primary">{t("repeat")}</Link> : null}
    </article>
  );
}
