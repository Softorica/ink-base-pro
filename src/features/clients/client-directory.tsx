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
import { useClientList, useSaveSegment } from "@/features/clients/use-clients";
import { ApiError } from "@/lib/api/client";

const control =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export function ClientDirectory() {
  const t = useTranslations("clients");
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [segment, setSegment] = useState("");
  const [archived, setArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [segmentName, setSegmentName] = useState("");
  const query = useClientList({ search, tag, segment, archived, page });
  const save = useSaveSegment();

  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }

  const view = query.data;
  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <Button asChild>
          <Link href="/clients/new">{t("create")}</Link>
        </Button>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="client-search">{t("search")}</Label>
          <Input id="client-search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="client-tag">{t("tag")}</Label>
          <select id="client-tag" className={control} value={tag} onChange={(event) => { setTag(event.target.value); setSegment(""); setPage(1); }}>
            <option value="">{t("allTags")}</option>
            {(view?.tags ?? []).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="client-segment">{t("segment")}</Label>
          <select id="client-segment" className={control} value={segment} onChange={(event) => { setSegment(event.target.value); setPage(1); }}>
            <option value="">{t("allSegments")}</option>
            {(view?.segments ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm" htmlFor="client-archived">
          <input id="client-archived" type="checkbox" className="size-4 accent-primary" checked={archived} onChange={(event) => { setArchived(event.target.checked); setPage(1); }} />
          {t("archivedOnly")}
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 space-y-1.5">
            <Label htmlFor="segment-name">{t("segmentName")}</Label>
            <Input id="segment-name" value={segmentName} onChange={(event) => setSegmentName(event.target.value)} />
          </div>
          <Button type="button" variant="outline" disabled={save.isPending} onClick={() => save.mutate({ name: segmentName, tag, search }, { onSuccess: () => setSegmentName("") })}>
            {t("saveSegment")}
          </Button>
        </div>
      </div>
      {!view && query.isLoading ? <LoadingState /> : null}
      {query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : null}
      {view && view.clients.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      <ul className="space-y-2">
        {(view?.clients ?? []).map((item) => (
          <li key={item.id} className="rounded-md border border-border p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/clients/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.displayName}</Link>
              <span className="text-sm">{item.outreach ? t("offered") : t("notOffered")}</span>
            </div>
            <p className="text-sm text-muted-foreground">{item.email} · {item.phone}{item.tags.length > 0 ? ` · ${item.tags.join(", ")}` : ""}</p>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" disabled={!view || view.page <= 1} onClick={() => view && setPage(view.page - 1)}>{t("previous")}</Button>
        <p className="text-sm">{view ? t("page", { page: view.page, pages: view.pageCount }) : ""}</p>
        <Button type="button" variant="outline" disabled={!view || view.page >= view.pageCount} onClick={() => view && setPage(view.page + 1)}>{t("next")}</Button>
      </div>
    </div>
  );
}
