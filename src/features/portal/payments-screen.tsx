"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

import { usePortalQuery } from "./api";

type Money = {
  invoices: { id: string; number: string; status: string; dueMinor: number }[];
  payments: { id: string; amountMinor: number; status: string; tender: string; receipt: boolean }[];
  deposits: { id: string; dueMinor: number }[];
};
type Paid = { id: string; status: string };

export function PaymentsScreen({ bookingId = "" }: { bookingId?: string }) {
  const t = useTranslations("portal");
  const query = usePortalQuery<Money>(["payments"], "/portal/payments");
  const [paid, setPaid] = useState<Paid | null>(null);
  const [message, setMessage] = useState("");
  const [method, setMethod] = useState("card");
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const deposit = query.data.deposits.find((item) => item.id === bookingId) ?? query.data.deposits[0];
  async function pay() {
    if (!deposit) return;
    try {
      const result = await apiRequest<Paid>("/portal/payments/checkout", { method: "POST", body: { bookingId: deposit.id, method } });
      setPaid(result.data);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : t("failedPay"));
    }
  }
  async function verify() {
    if (!paid) return;
    try {
      const result = await apiRequest<Paid>(`/portal/payments/${paid.id}/verify`, { method: "POST", body: {} });
      setPaid(result.data);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : t("failedPay"));
    }
  }
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("payments")}</h1>
      {query.data.invoices.length === 0 ? <EmptyState title={t("payments")} description={t("noInvoices")} /> : (
        <ul>{query.data.invoices.map((item) => <li key={item.id}>{`${item.number} · ${t(item.status)} · ${formatMinor(item.dueMinor, "USD")}`}</li>)}</ul>
      )}
      <ul>
        {query.data.payments.map((item) => (
          <li key={item.id}>
            {`${formatMinor(item.amountMinor, "USD")} · ${t(item.status)}`}
            {item.receipt ? <Link href={`/portal/payments/${item.id}/receipt`}>{t("receipt")}</Link> : null}
          </li>
        ))}
      </ul>
      {deposit && deposit.dueMinor > 0 ? (
        <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); void pay(); }}>
          <p>{`${t("deposit")} ${formatMinor(deposit.dueMinor, "USD")}`}</p>
          <Label htmlFor="pay-method">{t("method")}</Label>
          <select id="pay-method" className="h-9 rounded-md border border-input bg-card px-2 text-sm" value={method} onChange={(event) => setMethod(event.target.value)}>
            <option value="card">{t("card")}</option>
            <option value="bank">{t("bank")}</option>
          </select>
          <Button type="submit">{t("pay")}</Button>
        </form>
      ) : null}
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {paid ? <p id="payment-status">{t(paid.status)}</p> : null}
      {paid?.status === "initiated" ? <Button type="button" onClick={() => void verify()}>{t("verify")}</Button> : null}
    </div>
  );
}

export function PortalReceipt({ id }: { id: string }) {
  const t = useTranslations("portal");
  const query = usePortalQuery<{ clientName: string; status: string; amountMinor: number; currency: string }>(["receipt", id], `/portal/payments/${id}`);
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  return (
    <article className="mx-auto max-w-md space-y-4">
      <h1 className="text-xl font-semibold">{t("receipt")}</h1>
      <p>{query.data.clientName}</p>
      <p>{t(query.data.status)}</p>
      <p>{formatMinor(query.data.amountMinor, query.data.currency)}</p>
      <Button type="button" variant="outline" className="print:hidden" onClick={() => window.print()}>{t("print")}</Button>
    </article>
  );
}
