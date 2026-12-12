"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactElement } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCheckoutCard, useCollect, useRecordBank, useRecordCash, useRecordGift } from "@/features/payments/use-payments";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import type { PaymentView } from "@/schemas/payments";

export function PaymentForm({ invoiceId, bookingId }: { invoiceId: string; bookingId: string }) {
  const t = useTranslations("payments");
  const router = useRouter();
  const query = useCollect(invoiceId, bookingId);
  const cash = useRecordCash();
  const bank = useRecordBank();
  const card = useCheckoutCard();
  const gift = useRecordGift();
  const [invoice, setInvoice] = useState(invoiceId);
  const [tender, setTender] = useState("cash");
  const [amount, setAmount] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [bankName, setBankName] = useState("");
  const [reference, setReference] = useState("");
  const [transferDate, setTransferDate] = useState("");
  const [evidence, setEvidence] = useState("");
  const [giftCode, setGiftCode] = useState("");
  const [outcome, setOutcome] = useState("");
  const pending = cash.isPending || bank.isPending || card.isPending || gift.isPending;
  const message = [cash.error, bank.error, card.error, gift.error].find((item) => item instanceof ApiError)?.message ?? "";

  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const context = query.data;
  const selected = invoice || context.invoiceId;
  const offered = [context.tenders.cash ? "cash" : "", context.tenders.bank ? "bank" : "", context.tenders.card ? "card" : "", "gift"].filter(Boolean);
  const chosen = offered.includes(tender) ? tender : offered[0] ?? "gift";
  const due = context.invoices.find((item) => item.id === selected)?.dueMinor ?? context.dueMinor;
  const connect = context.connectEnabled;

  function finish(payment: PaymentView) {
    const stay = payment.tender === "card" && (payment.status === "pending" || payment.status === "failed");
    if (stay) {
      setOutcome(t(payment.status));
      return;
    }
    router.push(`/payments/${payment.id}`);
  }

  const body = { invoiceId: selected, bookingId: selected ? "" : bookingId, amount, cashReceived, bankName, reference, transferDate, evidence };

  return (
    <form className="mx-auto max-w-xl space-y-4" onSubmit={(event) => event.preventDefault()}>
      <h1 className="text-xl font-semibold">{t("collect")}</h1>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {outcome ? <p role="status" aria-label={t("paymentStatus")}>{outcome}</p> : null}
      <p className="text-sm">{t("due")} <span id="payment-due">{formatMinor(due, context.currency)}</span></p>
      <Field label={t("invoice")}>
        <select id="invoice" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={selected} onChange={(event) => setInvoice(event.target.value)}>
          {bookingId ? <option value="">{t("bookingDeposit")}</option> : null}
          {context.invoices.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </Field>
      <Field label={t("amount")}><Input id="amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} /></Field>
      <Field label={t("tender")}>
        <select id="tender" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={chosen} onChange={(event) => setTender(event.target.value)}>
          {context.tenders.cash ? <option value="cash">{t("cash")}</option> : null}
          {context.tenders.bank ? <option value="bank">{t("bankTransfer")}</option> : null}
          {context.tenders.card ? <option value="card" disabled={!connect}>{t("card")}</option> : null}
          <option value="gift">{t("gift")}</option>
        </select>
      </Field>
      {!connect ? <Link href="/connect" className="text-sm text-primary">{t("connect")}</Link> : null}
      {chosen === "cash" ? <Field label={t("cashReceived")}><Input id="cash-received" inputMode="decimal" value={cashReceived} onChange={(event) => setCashReceived(event.target.value)} /></Field> : null}
      {chosen === "bank" && context.tenders.bankInstructions ? <p className="text-sm">{context.tenders.bankInstructions}</p> : null}
      {chosen === "bank" ? (
        <>
          <Field label={t("bank")}><Input id="bank-name" value={bankName} onChange={(event) => setBankName(event.target.value)} /></Field>
          <Field label={t("reference")}><Input id="bank-reference" value={reference} onChange={(event) => setReference(event.target.value)} /></Field>
          <Field label={t("date")}><Input id="bank-date" type="date" value={transferDate} onChange={(event) => setTransferDate(event.target.value)} /></Field>
          <Field label={t("evidence")}><Input id="bank-evidence" value={evidence} onChange={(event) => setEvidence(event.target.value)} /></Field>
        </>
      ) : null}
      {chosen === "gift" ? <Field label={t("giftCode")}><Input id="gift-code" value={giftCode} onChange={(event) => setGiftCode(event.target.value)} /></Field> : null}
      {chosen === "cash" ? <Button type="button" disabled={pending} onClick={() => cash.mutate(body, { onSuccess: finish })}>{t("recordCash")}</Button> : null}
      {chosen === "bank" ? <Button type="button" disabled={pending} onClick={() => bank.mutate(body, { onSuccess: finish })}>{t("markPending")}</Button> : null}
      {chosen === "card" ? <Button type="button" disabled={pending || !connect} onClick={() => card.mutate(body, { onSuccess: finish })}>{t("checkout")}</Button> : null}
      {chosen === "gift" ? <Button type="button" disabled={pending} onClick={() => gift.mutate({ ...body, reference: giftCode }, { onSuccess: finish })}>{t("recordGift")}</Button> : null}
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactElement<{ id: string }> }) {
  const child = children;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={child.props.id}>{label}</Label>
      {children}
    </div>
  );
}
