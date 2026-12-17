"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable, StatStrip, StatusPill } from "@/components/shared/record-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useDuplicateService, useServices } from "@/features/services/use-services";
import { ApiError, apiRequest } from "@/lib/api/client";
import { notifySaved } from "@/lib/feedback";
import { formatMinor } from "@/lib/money";
import { SERVICE_VISIBILITY } from "@/schemas/catalog";

function move(ids: string[], index: number, direction: -1 | 1, reorder: { mutate: (ids: string[]) => void }) {
  const next = index + direction;
  if (index < 0 || next < 0 || next >= ids.length) {
    return;
  }
  const copy = [...ids];
  const [item] = copy.splice(index, 1);
  if (!item) {
    return;
  }
  copy.splice(next, 0, item);
  reorder.mutate(copy);
}

const control =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export function ServiceList() {
  const t = useTranslations("catalog");
  const query = useServices();
  const duplicate = useDuplicateService();
  const client = useQueryClient();
  const reorder = useMutation({
    mutationFn: (ids: string[]) => apiRequest("/services/reorder", { method: "POST", body: { ids } }),
    onSuccess: () => {
      notifySaved(t("saved"));
      void client.invalidateQueries({ queryKey: ["services"] });
    },
  });
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const visible = useMemo(
    () =>
      (query.data?.services ?? []).filter(
        (item) =>
          (!category || item.category === category) &&
          (!status || item.visibility === status) &&
          item.name.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [query.data?.services, category, status, search],
  );

  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader title={t("title")} description={t("summary")} actions={<Button asChild><Link href="/services/new">{t("create")}</Link></Button>} />
      <div className="grid gap-3 rounded-lg border border-border bg-card p-3 shadow-sm sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-3">
          <Label htmlFor="service-search">{t("search")}</Label>
          <Input id="service-search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="service-filter-category">{t("category")}</Label>
          <select id="service-filter-category" className={control} value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">{t("allCategories")}</option>
            {query.data.categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="service-filter-status">{t("statusLabel")}</Label>
          <select id="service-filter-status" className={control} value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">{t("allStatuses")}</option>
            {SERVICE_VISIBILITY.map((item) => (
              <option key={item} value={item}>{t(`status.${item}`)}</option>
            ))}
          </select>
        </div>
      </div>
      <StatStrip items={[
        { label: t("title"), value: String(query.data.services.length) },
        { label: t("category"), value: String(query.data.categories.length) },
        { label: t("status.published"), value: String(query.data.services.filter((item) => item.visibility === "published").length) },
      ]} />
      {query.data.services.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      {query.data.services.length > 0 && visible.length === 0 ? <p className="text-sm text-muted-foreground">{t("noMatch")}</p> : null}
      {visible.length > 0 ? (
        <RecordTable headers={[t("title"), t("category"), t("statusLabel")]} template="md:grid-cols-[minmax(0,1.4fr)_auto_auto]">
          {visible.slice(page * 8, page * 8 + 8).map((item) => {
            const index = query.data.services.findIndex((row) => row.id === item.id);
            return (
              <li key={item.id} className="space-y-2 px-4 py-3">
                <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1.4fr)_auto_auto]">
                  <Link href={`/services/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.name}</Link>
                  <span className="text-sm text-muted-foreground">{item.category}</span>
                  <StatusPill>{t(`status.${item.visibility}`)}</StatusPill>
                </div>
                <p className="text-sm font-medium">{formatMinor(item.price.amountMinor, item.price.currency)}</p>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" aria-label={`${t("moveUp")} ${item.name}`} disabled={reorder.isPending || index <= 0} onClick={() => move(query.data.services.map((row) => row.id), index, -1, reorder)}>
                    {t("moveUp")}
                  </Button>
                  <Button type="button" variant="outline" aria-label={`${t("moveDown")} ${item.name}`} disabled={reorder.isPending || index < 0 || index >= query.data.services.length - 1} onClick={() => move(query.data.services.map((row) => row.id), index, 1, reorder)}>
                    {t("moveDown")}
                  </Button>
                  <Button type="button" variant="outline" disabled={duplicate.isPending} onClick={() => duplicate.mutate(item.id)}>
                    {t("duplicate", { name: item.name })}
                  </Button>
                </div>
              </li>
            );
          })}
        </RecordTable>
      ) : null}
      {visible.length > 8 ? (
        <div className="flex gap-2">
          <Button type="button" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>{t("previous")}</Button>
          <Button type="button" variant="outline" disabled={(page + 1) * 8 >= visible.length} onClick={() => setPage(page + 1)}>{t("next")}</Button>
        </div>
      ) : null}
    </div>
  );
}
