"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <Button asChild><Link href="/invoices/new">{t("newInvoice")}</Link></Button>
      </header>
      <div className="flex flex-wrap gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="invoice-search">{t("search")}</Label>
          <Input id="invoice-search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="invoice-status">{t("status")}</Label>
          <select id="invoice-status" className="h-9 rounded-md border border-input bg-card px-2 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">{t("all")}</option>
            {INVOICE_STATUSES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </div>
      </div>
      {visible.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : (
        <ul className="space-y-2">
          {visible.map((invoice) => (
            <li key={invoice.id}>
              <Link href={`/invoices/${invoice.id}`} className="block rounded-md border border-border p-3 text-sm">
                <span className="font-medium">{invoice.number || t("draft")}</span>
                <span className="text-muted-foreground">{` · ${invoice.clientName} · ${t(invoice.displayStatus)} · ${formatMinor(invoice.total, invoice.currency)} · ${invoice.dueDate}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
