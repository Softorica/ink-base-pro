"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactElement } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useExpenses, useSaveExpense } from "@/features/expenses/use-expenses";
import { ApiError } from "@/lib/api/client";
import { formatMoneyInput } from "@/lib/money-input";
import { EXPENSE_CATEGORIES } from "@/schemas/finance-ops";

export function ExpenseForm({ id = "" }: { id?: string }) {
  const query = useExpenses();
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const current = id ? query.data.expenses.find((item) => item.id === id) : undefined;
  if (id && !current) return <ErrorState onRetry={() => void query.refetch()} />;
  return <Editor key={current?.id ?? "new"} initial={current} branches={query.data.branches} categories={query.data.categories} id={id} />;
}

function Editor({ id, initial, branches, categories }: { id: string; initial?: { vendor: string; amountMinor: number; category: (typeof EXPENSE_CATEGORIES)[number]; spentOn: string; branchId: string; receiptName: string }; branches: { id: string; name: string }[]; categories: (typeof EXPENSE_CATEGORIES)[number][] }) {
  const t = useTranslations("expenses");
  const router = useRouter();
  const save = useSaveExpense(id);
  const [vendor, setVendor] = useState(initial?.vendor ?? "");
  const [amount, setAmount] = useState(initial ? formatMoneyInput(initial.amountMinor) : "");
  const [category, setCategory] = useState<(typeof EXPENSE_CATEGORIES)[number]>(initial?.category ?? categories[0] ?? "supplies");
  const [spentOn, setSpentOn] = useState(initial?.spentOn ?? new Date().toISOString().slice(0, 10));
  const [branchId, setBranchId] = useState(initial?.branchId ?? branches[0]?.id ?? "");
  const [receiptName, setReceiptName] = useState(initial?.receiptName ?? "");

  const message = save.error instanceof ApiError ? save.error.message : "";
  return (
    <form className="mx-auto max-w-xl space-y-3" onSubmit={(event) => event.preventDefault()}>
      <h1 className="text-xl font-semibold">{id ? t("edit") : t("add")}</h1>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <Field id="expense-vendor" label={t("vendor")}><Input id="expense-vendor" value={vendor} onChange={(event) => setVendor(event.target.value)} /></Field>
      <Field id="expense-amount" label={t("amount")}><Input id="expense-amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} /></Field>
      <Field id="expense-form-category" label={t("category")}>
        <select id="expense-form-category" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={category} onChange={(event) => setCategory(event.target.value as (typeof EXPENSE_CATEGORIES)[number])}>
          {categories.map((item) => <option key={item} value={item}>{t(item)}</option>)}
        </select>
      </Field>
      <Field id="expense-date" label={t("date")}><Input id="expense-date" type="date" value={spentOn} onChange={(event) => setSpentOn(event.target.value)} /></Field>
      <Field id="expense-form-branch" label={t("branch")}>
        <select id="expense-form-branch" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={branchId} onChange={(event) => setBranchId(event.target.value)}>
          {branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </Field>
      <Field id="expense-receipt" label={t("receipt")}><Input id="expense-receipt" value={receiptName} onChange={(event) => setReceiptName(event.target.value)} /></Field>
      <Button type="button" disabled={save.isPending} onClick={() => save.mutate({ vendor, amount, category, spentOn, branchId, receiptName }, { onSuccess: () => router.push("/expenses") })}>{t("save")}</Button>
    </form>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactElement<{ id: string }> }) {
  return <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label>{children}</div>;
}
