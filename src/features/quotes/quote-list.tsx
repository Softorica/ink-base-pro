"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable, StatStrip, StatusPill } from "@/components/shared/record-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { useQuotes } from "@/features/quotes/use-quotes";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

export function QuoteList() {
  const t = useTranslations("quotes");
  const query = useQuotes();
  if (query.isPending) {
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
      <PageHeader title={t("title")} description={t("summary")} actions={<Button asChild><Link href="/quotes/new">{t("newQuote")}</Link></Button>} />
      <StatStrip items={[
        { label: t("title"), value: String(query.data.quotes.length) },
        { label: t("total"), value: formatMinor(query.data.quotes.reduce((sum, item) => sum + item.total, 0), query.data.quotes[0]?.currency ?? "USD") },
        { label: t("accepted"), value: String(query.data.quotes.filter((item) => item.status === "accepted").length) },
      ]} />
      {query.data.quotes.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : (
        <RecordTable headers={[t("title"), t("status"), t("total")]} template="md:grid-cols-[minmax(0,1fr)_auto_auto]">
          {query.data.quotes.map((quote) => (
            <li key={quote.id}>
              <Link href={`/quotes/${quote.id}`} className="grid items-center gap-3 px-4 py-3 text-sm md:grid-cols-[minmax(0,1fr)_auto_auto]">
                <span className="font-medium">{quote.clientName || quote.inquiryName || t("unassigned")}</span>
                <StatusPill>{t(quote.status)}</StatusPill>
                <span className="font-semibold">{formatMinor(quote.total, quote.currency)}</span>
              </Link>
            </li>
          ))}
        </RecordTable>
      )}
    </div>
  );
}
