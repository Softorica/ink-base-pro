"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { PaymentBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { usePayment, useProviderEvent, useRejectPayment, useVerifyPayment } from "@/features/payments/use-payments";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

export function PaymentDetail({ id }: { id: string }) {
  const t = useTranslations("payments");
  const query = usePayment(id);
  const verify = useVerifyPayment(id);
  const reject = useRejectPayment(id);
  const provider = useProviderEvent(id);
  const message = [verify.error, reject.error, provider.error].find((item) => item instanceof ApiError)?.message ?? "";

  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const payment = query.data;
  const reviewer = payment.status === "verified" ? t("verifiedBy") : t("reviewedBy");
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link href="/payments" className="text-sm text-primary">{t("back")}</Link>
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{payment.clientName || t("title")}</h1>
        <PaymentBadge status={payment.status} label={t(payment.status)} />
      </header>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {payment.status === "initiated" ? <p className="text-sm">{t("waiting")}</p> : null}
      {payment.review === "disputed" ? <p className="text-sm">{t("disputed")}</p> : null}
      {payment.review === "unmatched" ? <p className="text-sm">{t("unmatched")}</p> : null}
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <Item label={t("amount")} value={formatMinor(payment.amountMinor, payment.currency)} />
        <Item label={t("due")} value={formatMinor(payment.dueMinor, payment.currency)} due />
        <Item label={t("tender")} value={t(payment.tender === "bank" ? "bankTransfer" : payment.tender)} />
        <Item label={t("invoice")} value={payment.invoiceNumber} />
        {payment.reference ? <Item label={t("reference")} value={payment.reference} /> : null}
        {payment.bankName ? <Item label={t("bank")} value={payment.bankName} /> : null}
        {payment.cashReceivedMinor > 0 ? <Item label={t("change")} value={formatMinor(payment.changeMinor, payment.currency)} /> : null}
        {payment.submitterName ? <Item label={t("submitted")} value={payment.submitterName} /> : null}
        {payment.verifierName ? <Item label={reviewer} value={payment.verifierName} /> : null}
      </dl>
      <div className="flex flex-wrap gap-2">
        {payment.status === "verified" ? <Button asChild variant="outline"><Link href={`/payments/${payment.id}/receipt`}>{t("receipt")}</Link></Button> : null}
        {payment.canVerify ? <Button type="button" disabled={verify.isPending} onClick={() => verify.mutate()}>{t("verify")}</Button> : null}
        {payment.canVerify ? <Button type="button" variant="outline" disabled={reject.isPending} onClick={() => reject.mutate()}>{t("reject")}</Button> : null}
        {payment.status === "initiated" && payment.tender === "card" ? (
          <Button type="button" disabled={provider.isPending} onClick={() => provider.mutate()}>{t("providerEvent")}</Button>
        ) : null}
      </div>
    </div>
  );
}

function Item({ label, value, due = false }: { label: string; value: string; due?: boolean }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd id={due ? "payment-due" : undefined}>{value}</dd>
    </div>
  );
}
