"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useExpenses } from "@/features/expenses/use-expenses";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

export function ExpenseList() {
  const t = useTranslations("expenses");
  const query = useExpenses();
  const [category, setCategory] = useState("all");
  const [branch, setBranch] = useState("all");
  const rows = useMemo(() => (query.data?.expenses ?? []).filter((item) => (category === "all" || item.category === category) && (branch === "all" || item.branchId === branch)), [query.data, category, branch]);
  const total = rows.reduce((sum, item) => sum + item.amountMinor, 0);

  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;

  const branchName = (id: string) => query.data?.branches.find((item) => item.id === id)?.name ?? id;

  function exportCsv() {
    const header = "Date,Category,Vendor,Branch,Amount,Receipt";
    const lines = rows.map((item) => [item.spentOn, t(item.category), item.vendor, branchName(item.branchId), formatMinor(item.amountMinor, "USD"), item.receiptName].join(","));
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "expenses.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p id="expense-total" className="text-sm">{`${t("total")} ${formatMinor(total, "USD")}`}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={exportCsv}>{t("export")}</Button>
          <Button asChild><Link href="/expenses/new">{t("add")}</Link></Button>
        </div>
      </header>
      <div className="flex flex-wrap gap-3">
        <div className="space-y-1.5 text-sm"><Label htmlFor="expense-category">{t("category")}</Label>
          <select id="expense-category" className="h-9 rounded-md border border-input bg-card px-2" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">{t("all")}</option>
            {query.data.categories.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </div>
        <div className="space-y-1.5 text-sm"><Label htmlFor="expense-branch">{t("branch")}</Label>
          <select id="expense-branch" className="h-9 rounded-md border border-input bg-card px-2" value={branch} onChange={(event) => setBranch(event.target.value)}>
            <option value="all">{t("all")}</option>
            {query.data.branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {rows.map((item) => (
          <li key={item.id}><Link href={`/expenses/${item.id}`} className="block rounded-md border border-border p-3">{`${item.vendor} · ${t(item.category)} · ${formatMinor(item.amountMinor, "USD")} · ${item.spentOn}`}</Link></li>
        ))}
      </ul>
    </div>
  );
}
