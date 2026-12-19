"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { DataToolbar } from "@/components/shared/data-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialAvatar } from "@/components/shared/initial-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable, StatStrip, StatusPill } from "@/components/shared/record-table";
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
      <PageHeader title={t("title")} description={t("summary")} actions={<Button asChild><Link href="/clients/new">{t("create")}</Link></Button>} />
      <DataToolbar
        label={t("search")}
        query={search}
        onQuery={(value) => { setSearch(value); setPage(1); }}
        filters={
          <>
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
          </>
        }
        actions={
          <>
            <div className="space-y-1.5">
              <Label htmlFor="segment-name">{t("segmentName")}</Label>
              <Input id="segment-name" value={segmentName} onChange={(event) => setSegmentName(event.target.value)} />
            </div>
            <Button type="button" variant="outline" disabled={save.isPending} onClick={() => save.mutate({ name: segmentName, tag, search }, { onSuccess: () => setSegmentName("") })}>
              {t("saveSegment")}
            </Button>
          </>
        }
      />
      {!view && query.isLoading ? <LoadingState /> : null}
      {query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : null}
      {view ? <StatStrip items={[{ label: t("title"), value: String(view.clients.length) }, { label: t("tags"), value: String(view.tags.length) }, { label: t("segment"), value: String(view.segments.length) }]} /> : null}
      {view && view.clients.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      {view && view.clients.length > 0 ? (
        <RecordTable headers={[t("name"), t("email"), t("outreach")]} template="md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto]">
          {view.clients.map((item) => (
            <li key={item.id} className="grid items-center gap-3 px-4 py-3 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto]">
              <span className="flex items-center gap-3">
                <InitialAvatar name={item.displayName} />
                <span className="min-w-0">
                  <Link href={`/clients/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.displayName}</Link>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {item.tags.map((tagName) => <span key={tagName} className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{tagName}</span>)}
                  </span>
                </span>
              </span>
              <span className="text-sm text-muted-foreground">{item.email} · {item.phone}</span>
              <StatusPill>{item.outreach ? t("offered") : t("notOffered")}</StatusPill>
            </li>
          ))}
        </RecordTable>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" disabled={!view || view.page <= 1} onClick={() => view && setPage(view.page - 1)}>{t("previous")}</Button>
        <p className="text-sm">{view ? t("page", { page: view.page, pages: view.pageCount }) : ""}</p>
        <Button type="button" variant="outline" disabled={!view || view.page >= view.pageCount} onClick={() => view && setPage(view.page + 1)}>{t("next")}</Button>
      </div>
    </div>
  );
}
