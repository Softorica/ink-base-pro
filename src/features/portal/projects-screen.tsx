"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable } from "@/components/shared/record-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";

import { usePortalMutation, usePortalQuery } from "./api";

type Project = { id: string; style: string; placement: string; status: string };
type Design = { id: string; number: number; notes: string };
type Detail = Project & { milestones: { id: string; label: string; done: boolean }[]; sessions: { id: string; startsAt: string; status: string }[]; designs: Design[] };

export function ProjectsScreen() {
  const t = useTranslations("portal");
  const query = usePortalQuery<{ projects: Project[] }>(["projects"], "/portal/projects");
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  return (
    <div className="space-y-4">
      <PageHeader title={t("projects")} />
      {query.data.projects.length === 0 ? <EmptyState title={t("projects")} description={t("noProjects")} /> : (
        <RecordTable headers={[t("projects")]} template="grid-cols-1">
          {query.data.projects.map((item) => (
            <li key={item.id}><Link href={`/portal/projects/${item.id}`} className="block px-4 py-3 text-sm font-medium">{`${item.style} · ${item.placement}`}</Link></li>
          ))}
        </RecordTable>
      )}
    </div>
  );
}

export function ProjectScreen({ id }: { id: string }) {
  const t = useTranslations("portal");
  const [note, setNote] = useState("");
  const query = usePortalQuery<Detail>(["project", id], `/portal/projects/${id}`);
  const approve = usePortalMutation<Detail>(`/portal/projects/${id}/approve`, ["project", id]);
  const changes = usePortalMutation<unknown>(`/portal/projects/${id}/changes`, ["project", id]);
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const view = query.data;
  const latest = view.designs[view.designs.length - 1];
  const alert = approve.error instanceof ApiError ? approve.error.message : changes.error instanceof ApiError ? changes.error.message : "";
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-xl font-semibold">{view.style}</h1>
      <p>{`${view.placement} · ${t(view.status)}`}</p>
      <ul>{view.milestones.map((item) => <li key={item.id}>{`${item.label} · ${item.done ? t("done") : t("open")}`}</li>)}</ul>
      <ul>{view.sessions.map((item) => <li key={item.id}>{`${item.startsAt} · ${item.status}`}</li>)}</ul>
      {alert ? <p role="alert" className="text-sm text-destructive">{alert}</p> : null}
      <ul>{view.designs.map((item) => <li key={item.id}>{`${t("version", { number: item.number })} · ${item.notes}`}</li>)}</ul>
      {latest ? (
        <div className="space-y-2">
          <Button type="button" disabled={approve.isPending} onClick={() => approve.mutate({ versionId: latest.id })}>{t("approve")}</Button>
          <Label htmlFor="design-note">{t("changes")}</Label>
          <textarea id="design-note" className="min-h-20 w-full rounded-md border border-input bg-card px-2 py-1 text-sm" value={note} onChange={(event) => setNote(event.target.value)} />
          <Button type="button" variant="outline" disabled={changes.isPending} onClick={() => changes.mutate({ versionId: latest.id, body: note })}>{t("requestChanges")}</Button>
        </div>
      ) : null}
    </div>
  );
}
