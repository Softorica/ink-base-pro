"use client";

import { useTranslations } from "next-intl";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api/client";
import { notifySaved } from "@/lib/feedback";
import type { IssuedView } from "@/schemas/forms";

export function FormRecord({ form }: { form: IssuedView }) {
  const t = useTranslations("consent");
  const [revoked, setRevoked] = useState(Boolean(form.revokedAt));
  const values = new Map(form.answers.map((item) => [item.fieldId, item.value]));
  return (
    <article className="max-w-full space-y-3">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">{form.templateName}</h1>
          <p className="text-sm text-muted-foreground">{form.clientName} · {t(form.status)} · {t("version", { number: form.versionNumber })}</p>
        </div>
        {form.canPrint ? <Button type="button" variant="outline" onClick={() => window.print()}>{t("print")}</Button> : null}
        {form.canPrint && !revoked ? (
          <Button type="button" variant="outline" onClick={() => void apiRequest(`/forms/issued/${form.id}/revoke`, { method: "POST" }).then(() => { setRevoked(true); notifySaved(t("revoked")); })}>
            {t("revoke")}
          </Button>
        ) : null}
      </header>
      <p className="text-sm">{form.consentText}</p>
      <dl className="space-y-2 text-sm">
        {form.fields.filter((field) => field.type !== "signature").map((field) => (
          <div key={field.id}>
            <dt className="text-muted-foreground">{field.label}</dt>
            <dd>{values.get(field.id) || "—"}</dd>
          </div>
        ))}
      </dl>
      {form.signature && form.signedAt ? <p className="text-sm">{t("signedBy", { name: form.signature.signer, at: form.signedAt })}</p> : null}
    </article>
  );
}
