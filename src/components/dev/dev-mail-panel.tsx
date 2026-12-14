"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { useMockOutboxStore } from "@/stores/mock-outbox-store";

export function DevMailPanel() {
  const t = useTranslations("dev");
  const emails = useMockOutboxStore((state) => state.emails);

  if (emails.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("mailEmpty")}</p>;
  }

  return (
    <ul className="max-h-80 space-y-2 overflow-y-auto">
      {emails.map((email) => (
        <li key={email.id} className="rounded-md border border-border p-2">
          <p className="text-xs text-muted-foreground">{email.to}</p>
          {email.from ? <p className="text-xs">{`From ${email.from}`}</p> : null}
          {email.body ? <p className="text-sm">{email.body}</p> : null}
          <p className="text-sm">{t(email.kind === "verify" ? "verify" : email.kind === "reset" ? "reset" : email.kind === "invoice" ? "invoiceLink" : email.kind === "invite" ? "invite" : "formLink")}</p>
          <p className="text-xs text-muted-foreground">{t(email.state)}</p>
          <Link href={email.href} className="block break-all text-sm underline-offset-4 hover:underline">
            {email.kind === "form" || email.kind === "invoice" ? email.href : t(email.state)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
