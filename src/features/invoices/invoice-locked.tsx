"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useSendInvoice } from "@/features/invoices/use-invoices";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import type { InvoiceView } from "@/schemas/invoices";

export function InvoiceLocked({ invoice }: { invoice: InvoiceView }) {
  const t = useTranslations("invoices");
  const send = useSendInvoice(invoice.id);
  const message = send.error instanceof ApiError ? send.error.message : "";
  const rate = invoice.snapshots[0];
  const rateLabel = rate ? `${(rate.rateBps / 100).toFixed(2)}%` : "";
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/invoices" className="text-sm text-primary">{t("back")}</Link>
      <header>
        <h1 className="text-xl font-semibold">{invoice.number}</h1>
        <p className="text-sm text-muted-foreground">{invoice.clientName} · {t(invoice.displayStatus)}</p>
      </header>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {send.isSuccess ? <p className="text-sm">{t("sent")}</p> : null}
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <Item label={t("dueDate")} value={invoice.dueDate} />
        <Item label={t("taxProfile")} value={rate ? `${rate.name} ${rateLabel}` : ""} />
        <Item label={t("discount")} value={formatMinor(invoice.discount, invoice.currency)} />
        {invoice.roundingMinor !== 0 ? <Item label={t("rounding")} value={formatMinor(invoice.roundingMinor, invoice.currency)} /> : null}
        {invoice.depositMinor > 0 ? <Item label={t("deposit")} value={formatMinor(invoice.depositMinor, invoice.currency)} /> : null}
        <Item label={t("due")} value={formatMinor(invoice.dueMinor, invoice.currency)} />
      </dl>
      <aside className="ml-auto w-full max-w-xs rounded-lg border border-border bg-card p-4 text-right shadow-sm">
        <dl className="space-y-2">
          <Item label={t("tax")} value={formatMinor(invoice.taxMinor, invoice.currency)} />
          <Item label={t("total")} value={formatMinor(invoice.total, invoice.currency)} />
        </dl>
      </aside>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline"><Link href={`/invoices/${invoice.id}/preview`}>{t("preview")}</Link></Button>
        <Button type="button" disabled={send.isPending} onClick={() => send.mutate()}>{t("send")}</Button>
        {invoice.dueMinor > 0 && invoice.displayStatus !== "void" ? <Button asChild><Link href={`/payments/new?invoice=${invoice.id}`}>{t("collect")}</Link></Button> : null}
      </div>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd aria-label={label} className="nums text-right">{value}</dd>
    </div>
  );
}
