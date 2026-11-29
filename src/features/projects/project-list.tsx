"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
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
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <Button asChild><Link href="/projects/new">{t("create")}</Link></Button>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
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
      {!view && query.isLoading ? <LoadingState /> : null}
      {view && view.projects.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      <ul className="space-y-2">
        {(view?.projects ?? []).map((item) => (
          <li key={item.id} className="rounded-md border border-border p-3 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/projects/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.style} · {item.placement}</Link>
              <span>{t(item.status as ProjectStatus)}</span>
            </div>
            <p className="text-muted-foreground">{item.clientName} · {item.artistName} · {item.size}</p>
            <p className="text-muted-foreground">{item.nextSession ? item.nextSession.slice(0, 16).replace("T", " ") : t("noSession")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function projectMoney(amount: number) {
  return formatMinor(amount, "USD");
}
