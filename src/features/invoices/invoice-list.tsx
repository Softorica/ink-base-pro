"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { DataToolbar } from "@/components/shared/data-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable, StatStrip, StatusPill } from "@/components/shared/record-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useInvoices } from "@/features/invoices/use-invoices";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import { INVOICE_STATUSES } from "@/schemas/invoices";

export function InvoiceList() {
  const t = useTranslations("invoices");
  const query = useInvoices();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const visible = useMemo(() => (query.data?.invoices ?? []).filter((item) => {
    const haystack = `${item.clientName} ${item.number}`.toLowerCase();
    const matchesSearch = haystack.includes(search.trim().toLowerCase());
    return matchesSearch && (status === "all" || item.displayStatus === status);
  }), [query.data, search, status]);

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
      <PageHeader title={t("title")} description={t("summary")} actions={<Button asChild><Link href="/invoices/new">{t("newInvoice")}</Link></Button>} />
      <DataToolbar
        label={t("search")}
        query={search}
        onQuery={setSearch}
        filters={(
          <div className="space-y-1.5">
            <Label htmlFor="invoice-status">{t("status")}</Label>
            <select id="invoice-status" className="h-9 rounded-md border border-input bg-card px-2 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">{t("all")}</option>
              {INVOICE_STATUSES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
            </select>
          </div>
        )}
      />
      <StatStrip items={[
        { label: t("title"), value: String(visible.length) },
        { label: t("total"), value: formatMinor(visible.reduce((sum, item) => sum + item.total, 0), visible[0]?.currency ?? "USD") },
        { label: t("due"), value: String(visible.filter((item) => item.displayStatus !== "paid" && item.displayStatus !== "void").length) },
      ]} />
      {visible.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : (
        <RecordTable headers={[t("draft"), t("customer"), t("status"), t("total")]} template="md:grid-cols-[7rem_minmax(0,1fr)_auto_auto]">
          {visible.map((invoice) => (
            <li key={invoice.id}>
              <Link href={`/invoices/${invoice.id}`} className="grid items-center gap-3 px-4 py-3 text-sm md:grid-cols-[7rem_minmax(0,1fr)_auto_auto]">
                <span className="font-semibold">{invoice.number || t("draft")}</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{invoice.clientName}</span>
                  <span className="block truncate text-xs text-muted-foreground">{invoice.dueDate}</span>
                </span>
                <StatusPill>{t(invoice.displayStatus)}</StatusPill>
                <span className="nums text-right text-base font-semibold">{formatMinor(invoice.total, invoice.currency)}</span>
              </Link>
            </li>
          ))}
        </RecordTable>
      )}
    </div>
  );
}
