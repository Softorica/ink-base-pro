"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDuplicateService, useServices } from "@/features/services/use-services";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import { SERVICE_VISIBILITY } from "@/schemas/catalog";

const control =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export function ServiceList() {
  const t = useTranslations("catalog");
  const query = useServices();
  const duplicate = useDuplicateService();
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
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
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <Button asChild>
          <Link href="/services/new">{t("create")}</Link>
        </Button>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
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
      {query.data.services.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      {query.data.services.length > 0 && visible.length === 0 ? <p className="text-sm text-muted-foreground">{t("noMatch")}</p> : null}
      <ul className="space-y-2">
        {visible.map((item) => (
          <li key={item.id} className="rounded-md border border-border p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/services/${item.id}`} className="font-medium underline-offset-4 hover:underline">
                {item.name}
              </Link>
              <span className="text-sm">{t(`status.${item.visibility}`)}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {item.category} · {formatMinor(item.price.amountMinor, item.price.currency)}
            </p>
            <Button type="button" variant="outline" className="mt-2" disabled={duplicate.isPending} onClick={() => duplicate.mutate(item.id)}>
              {t("duplicate", { name: item.name })}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
