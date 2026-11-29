"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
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
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant={mode === "list" ? "default" : "outline"} onClick={() => setMode("list")}>{t("list")}</Button>
          <Button type="button" variant={mode === "board" ? "default" : "outline"} onClick={() => setMode("board")}>{t("board")}</Button>
        </div>
      </header>
      {items.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : null}
      {mode === "list" ? (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="rounded-md border border-border p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/inquiries/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.name}</Link>
                <span className="text-sm">{t(item.stage)}</span>
              </div>
              <p className="break-all text-sm text-muted-foreground">{item.email} · {item.source}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {LEAD_STAGES.map((stage) => (
            <section key={stage} aria-label={t(stage)} className="space-y-2 rounded-md border border-border p-3">
              <h2 className="text-sm font-semibold">{t(stage)}</h2>
              <StageItems stage={stage} items={items} />
            </section>
          ))}
        </div>
      )}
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
        <li key={item.id} className="rounded-md bg-muted/40 p-2 text-sm">
          <Link href={`/inquiries/${item.id}`} className="font-medium underline-offset-4 hover:underline">{item.name}</Link>
          <p className="text-muted-foreground">{item.source}</p>
        </li>
      ))}
    </ul>
  );
}
