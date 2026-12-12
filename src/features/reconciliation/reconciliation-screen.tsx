"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreditResult, ReconciliationView, RefundResult } from "@/features/reconciliation/api";
import { useCreditNote, useMatchStatement, useReconciliation, useRefund, useReplayEvent } from "@/features/reconciliation/use-reconciliation";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

export function ReconciliationScreen() {
  const t = useTranslations("reconciliation");
  const query = useReconciliation();
  const refund = useRefund();
  const credit = useCreditNote();
  const match = useMatchStatement();
  const replay = useReplayEvent();
  const [refundInvoice, setRefundInvoice] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [creditInvoice, setCreditInvoice] = useState("");
  const [creditAmount, setCreditAmount] = useState("");
  const [refundResult, setRefundResult] = useState<RefundResult | null>(null);
  const [creditResult, setCreditResult] = useState<CreditResult | null>(null);
  const message = [refund.error, credit.error, match.error, replay.error].find((item) => item instanceof ApiError)?.message ?? "";

  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const view = query.data;
  const refundId = refundInvoice || view.invoices.find((item) => item.refundableMinor > 0)?.id || view.invoices[0]?.id || "";
  const creditId = creditInvoice || view.invoices[0]?.id || "";
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("summary")}</p>
      </header>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <form className="space-y-3" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">{t("refund")}</h2>
        <Choice id="refund-invoice" label={t("invoice")} value={refundId} invoices={view.invoices} onChange={setRefundInvoice} />
        <Field id="refund-amount" label={t("amount")} value={refundAmount} onChange={setRefundAmount} />
        <Button type="button" disabled={refund.isPending} onClick={() => refund.mutate({ invoiceId: refundId, amount: refundAmount }, { onSuccess: setRefundResult })}>{t("refund")}</Button>
        {refundResult ? <RefundResultView result={refundResult} /> : null}
      </form>
      <form className="space-y-3" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">{t("credit")}</h2>
        <Choice id="credit-invoice" label={t("invoice")} value={creditId} invoices={view.invoices} onChange={setCreditInvoice} />
        <Field id="credit-amount" label={t("amount")} value={creditAmount} onChange={setCreditAmount} />
        <Button type="button" disabled={credit.isPending} onClick={() => credit.mutate({ invoiceId: creditId, amount: creditAmount }, { onSuccess: setCreditResult })}>{t("issue")}</Button>
        {creditResult ? <CreditResultView result={creditResult} /> : null}
      </form>
      <StatementList view={view} pending={match.isPending} onMatch={(id) => match.mutate(id)} />
      <RecordLists view={view} pending={replay.isPending} onReplay={(id) => replay.mutate(id)} />
    </div>
  );
}

function Choice({ id, label, value, invoices, onChange }: { id: string; label: string; value: string; invoices: ReconciliationView["invoices"]; onChange: (value: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} className="h-9 w-full max-w-md rounded-md border border-input bg-card px-2 text-sm" value={value} onChange={(event) => onChange(event.target.value)}>
        {invoices.map((item) => <option key={item.id} value={item.id}>{item.number}</option>)}
      </select>
    </div>
  );
}

function Field({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function RefundResultView({ result }: { result: RefundResult }) {
  const t = useTranslations("reconciliation");
  const status = result.statuses.includes("partially_refunded") ? t("partial") : t("refunded");
  return (
    <section aria-label={t("result")} className="space-y-1 text-sm">
      <p>{status}</p>
      <ul>
        {result.lines.map((line) => <li key={`${line.tender}-${line.amountMinor}`}>{`${t(line.tender)} ${formatMinor(line.amountMinor, "USD")}`}</li>)}
      </ul>
      <p>{`${t("taxReversed")} ${formatMinor(result.taxMinor, "USD")}`}</p>
    </section>
  );
}

function CreditResultView({ result }: { result: CreditResult }) {
  const t = useTranslations("reconciliation");
  return (
    <section aria-label={t("credit")} className="space-y-1 text-sm">
      <h3 className="text-base font-semibold">{result.number}</h3>
      <Link href={`/invoices/${result.invoiceId}`}>{result.invoiceNumber}</Link>
      <p>{formatMinor(result.amountMinor, "USD")}</p>
      <p>{t("locked")}</p>
    </section>
  );
}

function StatementList({ view, pending, onMatch }: { view: ReconciliationView; pending: boolean; onMatch: (id: string) => void }) {
  const t = useTranslations("reconciliation");
  return (
    <section aria-label={t("statements")} className="space-y-2">
      <h2 className="text-base font-semibold">{t("statements")}</h2>
      <ul className="space-y-2">
        {view.statements.map((line) => (
          <li key={line.id} className="flex flex-wrap items-center gap-3 text-sm">
            <span>{line.reference}</span>
            <span>{formatMinor(line.amountMinor, "USD")}</span>
            {line.state === "duplicate" ? <span>{t("duplicate")}</span> : null}
            {line.state === "unmatched" ? <span>{t("unmatched")}</span> : null}
            {line.state === "matched" ? <span>{t("verified")}</span> : null}
            {line.state === "ready" ? <Button type="button" disabled={pending} onClick={() => onMatch(line.id)}>{t("match")}</Button> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecordLists({ view, pending, onReplay }: { view: ReconciliationView; pending: boolean; onReplay: (id: string) => void }) {
  const t = useTranslations("reconciliation");
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section aria-label={t("ledger")}>
        <h2 className="text-base font-semibold">{t("ledger")}</h2>
        <ul className="text-sm">{view.ledger.filter((item) => item.memo === "reversal").map((item) => <li key={item.id}>{`${item.memo} ${formatMinor(item.amountMinor, "USD")}`}</li>)}</ul>
      </section>
      <section aria-label={t("events")}>
        <h2 className="text-base font-semibold">{t("events")}</h2>
        <ul className="space-y-1 text-sm">
          {view.events.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <span>{`${item.label} · ${item.state}`}</span>
              <Button type="button" variant="outline" disabled={pending} onClick={() => onReplay(item.id)}>{t("replay")}</Button>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label={t("disputes")}>
        <h2 className="text-base font-semibold">{t("disputes")}</h2>
        <ul className="text-sm">{view.disputes.map((item) => <li key={item.id}>{`${t("chargedBack")} ${formatMinor(item.amountMinor, "USD")}`}</li>)}</ul>
      </section>
    </div>
  );
}
