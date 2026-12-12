"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { usePayment } from "@/features/payments/use-payments";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

export function PaymentReceipt({ id }: { id: string }) {
  const t = useTranslations("payments");
  const query = usePayment(id);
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
  return (
    <article className="mx-auto max-w-md space-y-4">
      <h1 className="text-xl font-semibold">{t("receipt")}</h1>
      <p className="text-sm">{payment.clientName}</p>
      <p className="text-sm">{t(payment.status)}</p>
      <p className="text-lg font-medium">{formatMinor(payment.amountMinor, payment.currency)}</p>
      {payment.cashReceivedMinor > 0 ? <p className="text-sm">{`${t("change")} ${formatMinor(payment.changeMinor, payment.currency)}`}</p> : null}
      <div className="flex gap-2 print:hidden">
        <Button type="button" variant="outline" onClick={() => window.print()}>{t("print")}</Button>
        <Button asChild variant="outline"><Link href={`/payments/${payment.id}`}>{t("back")}</Link></Button>
      </div>
    </article>
  );
}
