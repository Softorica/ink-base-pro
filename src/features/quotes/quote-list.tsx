"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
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
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <Button asChild><Link href="/quotes/new">{t("newQuote")}</Link></Button>
      </header>
      {query.data.quotes.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : (
        <ul className="space-y-2">
          {query.data.quotes.map((quote) => (
            <li key={quote.id}>
              <Link href={`/quotes/${quote.id}`} className="block rounded-md border border-border p-3 text-sm">
                <span className="font-medium">{quote.clientName || quote.inquiryName || t("unassigned")}</span>
                <span className="text-muted-foreground">{` · ${t(quote.status)} · ${formatMinor(quote.total, quote.currency)}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
