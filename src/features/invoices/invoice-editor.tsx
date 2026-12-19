"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { InvoiceDraftInput } from "@/features/invoices/api";
import { formatMinor } from "@/lib/money";
import { formatMoneyInput } from "@/lib/money-input";
import type { InvoiceView } from "@/schemas/invoices";

type Option = { id: string; name: string };

export function InvoiceEditor({
  invoice,
  clients,
  taxes,
  pending,
  message,
  onSubmit,
}: {
  invoice: InvoiceView;
  clients: Option[];
  taxes: Option[];
  pending: boolean;
  message: string;
  onSubmit: (input: InvoiceDraftInput, issue: boolean) => void;
}) {
  const t = useTranslations("invoices");
  const line = invoice.lines[0];
  const [clientId, setClientId] = useState(invoice.clientId);
  const [description, setDescription] = useState(line?.description ?? "");
  const [quantity, setQuantity] = useState(line ? String(line.quantity) : "1");
  const [rate, setRate] = useState(line ? formatMoneyInput(line.rateMinor) : "");
  const [discount, setDiscount] = useState(line ? formatMoneyInput(line.discountMinor) : "0.00");
  const [taxProfileId, setTaxProfileId] = useState(line?.taxProfileId ?? "");
  const [dueDate, setDueDate] = useState(invoice.dueDate);

  function payload(issue: boolean): InvoiceDraftInput {
    return {
      clientId,
      bookingId: invoice.bookingId,
      projectSessionId: invoice.projectSessionId,
      quoteId: invoice.quoteId,
      dueDate,
      depositMinor: invoice.depositMinor,
      lines: [{ description, quantity: Number(quantity), rate, discount, taxProfileId }],
      issue,
    };
  }

  return (
    <form
      className="mx-auto max-w-3xl space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(payload(false), false);
      }}
    >
      <Link href="/invoices" className="text-sm text-primary">{t("back")}</Link>
      <header>
        <h1 className="text-xl font-semibold">{invoice.clientName || t("newInvoice")}</h1>
        <p className="text-sm text-muted-foreground">{t("draft")}</p>
      </header>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="invoice-customer">{t("customer")}</Label>
          <select id="invoice-customer" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={clientId} onChange={(event) => setClientId(event.target.value)}>
            <option value="">{t("choose")}</option>
            {clients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <Field id="invoice-due" label={t("dueDate")} type="date" value={dueDate} onChange={setDueDate} />
        <Field id="invoice-description" label={t("description")} value={description} onChange={setDescription} />
        <Field id="invoice-quantity" label={t("quantity")} value={quantity} onChange={setQuantity} />
        <Field id="invoice-rate" label={t("rate")} value={rate} onChange={setRate} />
        <Field id="invoice-discount" label={t("discount")} value={discount} onChange={setDiscount} />
        <div className="space-y-1.5">
          <Label htmlFor="invoice-tax">{t("taxProfile")}</Label>
          <select id="invoice-tax" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={taxProfileId} onChange={(event) => setTaxProfileId(event.target.value)}>
            <option value="">{t("choose")}</option>
            {taxes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      </div>
      {invoice.depositMinor > 0 ? <p className="text-sm">{`${t("deposit")} ${formatMinor(invoice.depositMinor, invoice.currency)}`}</p> : null}
      <aside className="ml-auto w-full max-w-xs rounded-lg border border-border bg-card p-4 text-right shadow-sm">
        <p className="nums text-sm">{`${t("total")} ${formatMinor(invoice.total, invoice.currency)}`}</p>
      </aside>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="outline" disabled={pending}>{t("saveDraft")}</Button>
        <Button type="button" disabled={pending} onClick={() => onSubmit(payload(true), true)}>{t("issue")}</Button>
      </div>
    </form>
  );
}

function Field({ id, label, value, onChange, type = "text" }: { id: string; label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
