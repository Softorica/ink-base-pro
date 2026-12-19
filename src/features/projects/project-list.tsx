"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatStrip, StatusPill } from "@/components/shared/record-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProjectList } from "@/features/projects/use-projects";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import { PROJECT_STATUSES, type ProjectStatus } from "@/schemas/projects";

const control = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm";

export function ProjectList() {
  const t = useTranslations("projects");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [artist, setArtist] = useState("");
  const query = useProjectList({ search, status, artist, clientId: "" });

  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const view = query.data;
  return (
    <div className="space-y-4">
      <PageHeader title={t("title")} description={t("summary")} actions={<Button asChild><Link href="/projects/new">{t("create")}</Link></Button>} />
      <div className="grid gap-3 rounded-lg border border-border bg-card p-3 shadow-sm sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-3">
          <Label htmlFor="project-search">{t("search")}</Label>
          <Input id="project-search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="project-status">{t("status")}</Label>
          <select id="project-status" className={control} value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">{t("allStatuses")}</option>
            {PROJECT_STATUSES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="project-artist">{t("artist")}</Label>
          <select id="project-artist" className={control} value={artist} onChange={(event) => setArtist(event.target.value)}>
            <option value="">{t("allArtists")}</option>
            {(view?.artists ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      </div>
      {view ? <StatStrip items={[{ label: t("title"), value: String(view.projects.length) }, { label: t("artist"), value: String(view.artists.length) }, { label: t("noSession"), value: String(view.projects.filter((item) => !item.nextSession).length) }]} /> : null}
      {!view && query.isLoading ? <LoadingState /> : null}
      {view && view.projects.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      {view && view.projects.length > 0 ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {view.projects.map((item) => (
            <li key={item.id} className="space-y-3 rounded-lg border border-border bg-card p-4 text-sm shadow-sm">
              <span className="flex items-start justify-between gap-3">
                <span>
                  <Link href={`/projects/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.style} · {item.placement}</Link>
                  <span className="block text-muted-foreground">{item.clientName} · {item.size}</span>
                </span>
                <StatusPill>{t(item.status as ProjectStatus)}</StatusPill>
              </span>
              <span className="block text-muted-foreground">{item.artistName}</span>
              <Progress value={projectShare(item.status as ProjectStatus)} label={t(item.status as ProjectStatus)} />
              <span className="block text-xs text-muted-foreground">{item.nextSession ? item.nextSession.slice(0, 16).replace("T", " ") : t("noSession")}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function projectShare(status: ProjectStatus) {
  const index = PROJECT_STATUSES.indexOf(status);
  return Math.round(((index + 1) / PROJECT_STATUSES.length) * 100);
}

export function projectMoney(amount: number) {
  return formatMinor(amount, "USD");
}
