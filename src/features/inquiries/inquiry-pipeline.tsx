"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable, StatStrip, StatusPill } from "@/components/shared/record-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { useInquiryList } from "@/features/inquiries/use-inquiries";
import { ApiError } from "@/lib/api/client";
import { LEAD_STAGES, type LeadStage } from "@/schemas/inquiries";

export function InquiryPipeline() {
  const t = useTranslations("inquiries");
  const query = useInquiryList();
  const [mode, setMode] = useState<"list" | "board">("list");

  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const items = query.data.inquiries;
  return (
    <div className="space-y-4">
      <PageHeader
        title={t("title")}
        description={t("summary")}
        actions={(
          <div className="flex gap-2">
            <Button type="button" variant={mode === "list" ? "default" : "outline"} onClick={() => setMode("list")}>{t("list")}</Button>
            <Button type="button" variant={mode === "board" ? "default" : "outline"} onClick={() => setMode("board")}>{t("board")}</Button>
          </div>
        )}
      />
      <StatStrip items={[
        { label: t("title"), value: String(items.length) },
        { label: t("new"), value: String(items.filter((item) => item.stage === "new").length) },
        { label: t("booked"), value: String(items.filter((item) => item.stage === "booked").length) },
      ]} />
      {items.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      {mode === "list" && items.length > 0 ? (
        <RecordTable headers={[t("name"), t("email"), t("stage")]} template="md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]">
          {items.map((item) => (
            <li key={item.id} className="grid items-center gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]">
              <Link href={`/inquiries/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.name}</Link>
              <span className="break-all text-sm text-muted-foreground">{item.email} · {item.source}</span>
              <StatusPill>{t(item.stage)}</StatusPill>
            </li>
          ))}
        </RecordTable>
      ) : null}
      {mode === "board" ? (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {LEAD_STAGES.map((stage) => (
            <section key={stage} aria-label={t(stage)} className="min-w-60 flex-1 space-y-2 rounded-lg border border-border bg-muted/40 p-3">
              <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t(stage)}</h2>
              <StageItems stage={stage} items={items} />
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function StageItems({ stage, items }: { stage: LeadStage; items: { id: string; name: string; source: string; stage: LeadStage }[] }) {
  const rows = items.filter((item) => item.stage === stage);
  if (rows.length === 0) {
    return null;
  }
  return (
    <ul className="space-y-2">
      {rows.map((item) => (
        <li key={item.id} className="rounded-lg border border-border bg-card p-3 text-sm shadow-sm">
          <Link href={`/inquiries/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.name}</Link>
          <p className="text-muted-foreground">{item.source}</p>
        </li>
      ))}
    </ul>
  );
}
