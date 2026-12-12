"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { useQuote, useQuotePrefill } from "@/features/quotes/use-quotes";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { formatMinor } from "@/lib/money";
import { formatMoneyInput } from "@/lib/money-input";
import type { QuoteView } from "@/schemas/quotes";

export function QuoteScreen({ id, inquiryId = "" }: { id: string; inquiryId?: string }) {
  const existing = useQuote(id);
  const prefill = useQuotePrefill(id === "new" ? inquiryId : "");
  const query = id === "new" ? prefill : existing;
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && (query.error.code === "FORBIDDEN" || query.error.code === "NOT_FOUND")) {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const quote = id === "new" && "draft" in query.data ? query.data.draft : query.data as QuoteView;
  return <QuoteBody quote={quote} />;
}

function QuoteBody({ quote }: { quote: QuoteView }) {
  const t = useTranslations("quotes");
  const line = quote.lines[0];
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/quotes" className="text-sm text-primary">{t("back")}</Link>
      <header>
        <h1 className="text-xl font-semibold">{quote.clientName || quote.inquiryName || t("newQuote")}</h1>
        <p className="text-sm text-muted-foreground">{t(quote.status)}</p>
      </header>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">{t("validUntil")}</dt>
          <dd><input aria-label={t("validUntil")} className="h-9 rounded-md border border-input bg-card px-2" value={quote.validUntil} readOnly /></dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("rate")}</dt>
          <dd><input aria-label={t("rate")} className="h-9 rounded-md border border-input bg-card px-2" value={line ? formatMoneyInput(line.rateMinor) : ""} readOnly /></dd>
        </div>
        <Item label={t("discount")} value={formatMinor(quote.discount, quote.currency)} />
        <Item label={t("tax")} value={formatMinor(quote.taxMinor, quote.currency)} />
        <Item label={t("total")} value={formatMinor(quote.total, quote.currency)} />
      </dl>
      {quote.status === "accepted" && quote.id !== "new" ? (
        <Button asChild><Link href={`/invoices/new?quote=${quote.id}`}>{t("convert")}</Link></Button>
      ) : null}
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
