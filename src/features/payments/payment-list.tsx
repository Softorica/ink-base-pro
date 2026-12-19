"use client";

import Link from "next/link";
import { Banknote, CreditCard, Gift, Landmark } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable, StatStrip } from "@/components/shared/record-table";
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
      <PageHeader title={t("title")} description={t("summary")} actions={<Button asChild><Link href="/payments/new">{t("collect")}</Link></Button>} />
      <p className="w-fit rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">{query.data.dualControl ? t("dualOn") : t("dualOff")}</p>
      <div className="flex flex-wrap gap-3 rounded-lg border border-border bg-card p-3 shadow-sm">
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
      <StatStrip items={[
        { label: t("title"), value: String(visible.length) },
        { label: t("amount"), value: formatMinor(visible.reduce((sum, item) => sum + item.amountMinor, 0), visible[0]?.currency ?? "USD") },
        { label: t("verified"), value: String(visible.filter((item) => item.status === "verified").length) },
      ]} />
      {visible.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : (
        <RecordTable headers={[t("title"), t("tender"), t("amount"), t("date"), t("status")]} template="md:grid-cols-[minmax(0,1.2fr)_auto_auto_auto_auto]">
          {visible.map((payment) => (
            <li key={payment.id}>
              <Link href={`/payments/${payment.id}`} className="grid items-center gap-3 px-4 py-3 text-sm md:grid-cols-[minmax(0,1.2fr)_auto_auto_auto_auto]">
                <span className="font-medium">{payment.clientName || t("title")}</span>
                <span className="inline-flex items-center gap-1 text-muted-foreground"><TenderIcon tender={payment.tender} />{t(payment.tender === "bank" ? "bankTransfer" : payment.tender)}</span>
                <span className="nums text-right font-semibold">{formatMinor(payment.amountMinor, payment.currency)}</span>
                <span className="text-muted-foreground">{payment.createdOn}</span>
                <PaymentBadge status={payment.status} label={t(payment.status)} />
              </Link>
            </li>
          ))}
        </RecordTable>
      )}
    </div>
  );
}

function TenderIcon({ tender }: { tender: string }) {
  const Icon = tender === "bank" ? Landmark : tender === "card" ? CreditCard : tender === "gift" ? Gift : Banknote;
  return <Icon aria-hidden="true" className="size-4 text-primary" />;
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
