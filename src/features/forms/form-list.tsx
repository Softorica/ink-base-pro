"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatStrip } from "@/components/shared/record-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { PlansPanel } from "@/features/aftercare/plans-panel";
import { useFormList } from "@/features/forms/use-forms";
import { ApiError } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

export function FormList() {
  const t = useTranslations("consent");
  const role = useSessionStore((state) => state.role);
  const [tab, setTab] = useState<"templates" | "plans">("templates");
  const query = useFormList();
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("summary")} actions={<Link href="/forms/new" className="text-sm font-medium text-primary">{t("newTemplate")}</Link>} />
      {can(role, "studio.consent.edit") ? (
        <div role="tablist" aria-label={t("title")} className="flex gap-2">
          <button type="button" role="tab" aria-selected={tab === "templates"} className={`rounded-md px-3 py-1.5 text-sm ${tab === "templates" ? "bg-primary text-primary-foreground" : "border border-border"}`} onClick={() => setTab("templates")}>{t("templates")}</button>
          <button type="button" role="tab" aria-selected={tab === "plans"} className={`rounded-md px-3 py-1.5 text-sm ${tab === "plans" ? "bg-primary text-primary-foreground" : "border border-border"}`} onClick={() => setTab("plans")}>{t("plans")}</button>
        </div>
      ) : null}
      {tab === "plans" ? <PlansPanel /> : null}
      {tab === "templates" ? <StatStrip items={[{ label: t("templates"), value: String(query.data.templates.length) }, { label: t("issued"), value: String(query.data.issued.length) }, { label: t("signed"), value: String(query.data.issued.filter((item) => item.status === "signed").length) }]} /> : null}
      {tab === "templates" && query.data.templates.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      {tab === "templates" && query.data.templates.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {query.data.templates.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
              <Link href={`/forms/${item.id}`} className="text-sm font-medium underline-offset-4 hover:underline">{item.name}</Link>
              <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800 dark:bg-teal-900 dark:text-teal-50">{t("version", { number: item.currentVersion })}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {tab === "templates" ? <section className="space-y-2 rounded-lg border border-border bg-card p-4 shadow-sm" aria-label={t("issued")}>
        <h2 className="text-sm font-semibold">{t("issued")}</h2>
        <IssuedRows rows={query.data.issued} />
      </section> : null}
    </div>
  );
}

export function IssuedRows({ rows }: { rows: { id: string; templateName: string; clientName: string; status: "pending" | "signed" | "outdated"; versionNumber: number }[] }) {
  const t = useTranslations("consent");
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("emptyClient")}</p>;
  }
  return (
    <ul className="space-y-2">
      {rows.map((item) => (
        <li key={item.id} className="rounded-md bg-muted/40 px-3 py-2">
          <Link href={`/forms/issued/${item.id}`} className="text-sm underline-offset-4 hover:underline">{item.templateName}</Link>
          <span className="text-sm text-muted-foreground">{` · ${item.clientName} · ${t(item.status)} · ${t("version", { number: item.versionNumber })}`}</span>
        </li>
      ))}
    </ul>
  );
}
