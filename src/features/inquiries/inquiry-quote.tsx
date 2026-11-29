"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useInquiryQuote } from "@/features/inquiries/use-inquiries";
import { formatMinor } from "@/lib/money";
import { ApiError } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import type { InquiryDetail } from "@/schemas/inquiries";
import { useSessionStore } from "@/stores/session-store";

export function InquiryQuote({ inquiry }: { inquiry: InquiryDetail }) {
  const t = useTranslations("inquiries");
  const role = useSessionStore((state) => state.role);
  const save = useInquiryQuote(inquiry.id);
  const [amount, setAmount] = useState(inquiry.quote ? String(Math.floor(inquiry.quote.amountMinor / 100)) : "");
  const [validUntil, setValidUntil] = useState(inquiry.quote?.validUntil ?? "");
  const [notes, setNotes] = useState(inquiry.quote?.notes ?? "");
  const message = save.error instanceof ApiError ? save.error.message : "";

  return (
    <section className="space-y-3" aria-label={t("quote")}>
      <h2 className="text-sm font-semibold">{t("quote")}</h2>
      {inquiry.quote ? <p className="text-sm">{formatMinor(inquiry.quote.amountMinor, inquiry.quote.currency)} · {inquiry.quote.validUntil}</p> : null}
      {can(role, "studio.quotes") ? (
        <Link href={`/quotes/new?inquiry=${inquiry.id}`} className="text-sm text-primary">{t("openBuilder")}</Link>
      ) : (
        <p className="text-sm text-muted-foreground">{t("quoteLater")}</p>
      )}
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ amount, validUntil, notes });
        }}
      >
        {message ? <p role="alert" className="text-sm text-destructive sm:col-span-2">{message}</p> : null}
        <FormField id="inquiry-amount" label={t("amount")}>
          <Input id="inquiry-amount" inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </FormField>
        <FormField id="inquiry-until" label={t("validUntil")}>
          <Input id="inquiry-until" type="date" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} />
        </FormField>
        <FormField id="inquiry-quote-notes" label={t("quoteNotes")}>
          <textarea id="inquiry-quote-notes" className="h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </FormField>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={save.isPending}>{t("saveQuote")}</Button>
        </div>
      </form>
    </section>
  );
}
