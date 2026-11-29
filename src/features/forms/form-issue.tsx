"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useIssueForm } from "@/features/forms/use-forms";
import { ApiError } from "@/lib/api/client";
import type { FormTemplateView } from "@/schemas/forms";

const control = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm";

export function FormIssue({ template }: { template: FormTemplateView }) {
  const t = useTranslations("consent");
  const issue = useIssueForm(template.id);
  const [clientId, setClientId] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [issuedId, setIssuedId] = useState("");
  const bookings = template.bookings.filter((item) => item.clientId === clientId);
  const message = issue.error instanceof ApiError ? issue.error.message : "";

  function submit(event: FormEvent) {
    event.preventDefault();
    issue.mutate({ clientId, bookingId }, { onSuccess: (result) => setIssuedId(result.id) });
  }

  return (
    <form aria-label={t("issue")} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-2" onSubmit={submit}>
      <h2 className="text-sm font-semibold sm:col-span-2">{t("issue")}</h2>
      {message ? <p role="alert" className="text-sm text-destructive sm:col-span-2">{message}</p> : null}
      <div className="space-y-1.5">
        <Label htmlFor="issue-client">{t("client")}</Label>
        <select id="issue-client" className={control} value={clientId} onChange={(event) => { setClientId(event.target.value); setBookingId(""); }}>
          <option value="">{t("chooseClient")}</option>
          {template.clients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="issue-booking">{t("booking")}</Label>
        <select id="issue-booking" className={control} value={bookingId} onChange={(event) => setBookingId(event.target.value)}>
          <option value="">{t("noBooking")}</option>
          {bookings.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </div>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" disabled={issue.isPending || !clientId}>{t("sendLink")}</Button>
        {issuedId ? <Link href={`/forms/issued/${issuedId}`} className="self-center text-sm text-primary">{t("capture")}</Link> : null}
      </div>
    </form>
  );
}
