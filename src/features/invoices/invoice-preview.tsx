"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { useInvoice } from "@/features/invoices/use-invoices";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

export function InvoicePreview({ id }: { id: string }) {
  const t = useTranslations("invoices");
  const query = useInvoice(id);
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && (query.error.code === "FORBIDDEN" || query.error.code === "NOT_FOUND")) {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const invoice = query.data;
  return (
    <article className="mx-auto max-w-3xl space-y-4 bg-card p-6">
      <Link href={`/invoices/${invoice.id}`} className="text-sm text-primary print:hidden">{t("back")}</Link>
      <header>
        <h1 className="text-xl font-semibold">{invoice.number || t("draft")}</h1>
        <p className="text-sm">{invoice.clientName}</p>
      </header>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="py-2">{t("description")}</th>
            <th>{t("quantity")}</th>
            <th>{t("total")}</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((line) => (
            <tr key={line.id} className="border-b border-border">
              <td className="py-2">{line.description}</td>
              <td>{line.quantity}</td>
              <td>{formatMinor(line.quantity * line.rateMinor, invoice.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{`${t("tax")} ${formatMinor(invoice.taxMinor, invoice.currency)}`}</p>
      <p>{`${t("total")} ${formatMinor(invoice.total, invoice.currency)}`}</p>
      <p>{`${t("due")} ${formatMinor(invoice.dueMinor, invoice.currency)}`}</p>
      <Button type="button" className="print:hidden" onClick={() => window.print()}>{t("print")}</Button>
    </article>
  );
}
