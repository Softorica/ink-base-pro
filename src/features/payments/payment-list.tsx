"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { PaymentBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePayments } from "@/features/payments/use-payments";
import { ApiError } from "@/lib/api/client";
import { PAYMENT_STATUSES } from "@/lib/constants/payment";
import { formatMinor } from "@/lib/money";
import { TENDERS } from "@/schemas/payments";

export function PaymentList() {
  const t = useTranslations("payments");
  const query = usePayments();
  const [status, setStatus] = useState("all");
  const [tender, setTender] = useState("all");
  const [date, setDate] = useState("");
  const visible = useMemo(() => (query.data?.payments ?? []).filter((item) => {
    const statusOk = status === "all" || item.status === status;
    const tenderOk = tender === "all" || item.tender === tender;
    const dateOk = !date || item.createdOn === date;
    return statusOk && tenderOk && dateOk;
  }), [query.data, status, tender, date]);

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
          <p className="text-sm">{query.data.dualControl ? t("dualOn") : t("dualOff")}</p>
        </div>
        <Button asChild><Link href="/payments/new">{t("collect")}</Link></Button>
      </header>
      <div className="flex flex-wrap gap-3">
        <Filter id="payment-status" label={t("status")} value={status} onChange={setStatus}>
          <option value="all">{t("all")}</option>
          {PAYMENT_STATUSES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
        </Filter>
        <Filter id="payment-tender" label={t("tender")} value={tender} onChange={setTender}>
          <option value="all">{t("all")}</option>
          {TENDERS.map((item) => <option key={item} value={item}>{t(item === "bank" ? "bankTransfer" : item)}</option>)}
        </Filter>
        <div className="space-y-1.5">
          <Label htmlFor="payment-date">{t("date")}</Label>
          <Input id="payment-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
      </div>
      {visible.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : (
        <ul className="space-y-2">
          {visible.map((payment) => (
            <li key={payment.id}>
              <Link href={`/payments/${payment.id}`} className="flex items-center justify-between gap-3 rounded-md border border-border p-3 text-sm">
                <span>{`${payment.clientName || t("title")} · ${t(payment.tender === "bank" ? "bankTransfer" : payment.tender)} · ${formatMinor(payment.amountMinor, payment.currency)} · ${payment.createdOn}`}</span>
                <PaymentBadge status={payment.status} label={t(payment.status)} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Filter({ id, label, value, onChange, children }: { id: string; label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} className="h-9 rounded-md border border-input bg-card px-2 text-sm" value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </div>
  );
}
