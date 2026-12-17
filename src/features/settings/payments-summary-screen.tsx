"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation, useQuery } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type View = { header: string; footer: string; defaultDepositPercent: number };

export function PaymentsSummaryScreen() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["settings", "receipts"], queryFn: () => apiRequest<View>("/settings/receipts").then((result) => result.data) });
  if (!can(role, "studio.taxes.configure", organizationId) && !can(role, "studio.stripe.connect", organizationId)) return <PermissionDenied />;
  return <AdminQuery query={query}>{(view) => <Editor view={view} />}</AdminQuery>;
}

function Editor({ view }: { view: View }) {
  const t = useTranslations("settings");
  const [header, setHeader] = useState(view.header);
  const [footer, setFooter] = useState(view.footer);
  const [deposit, setDeposit] = useState(String(view.defaultDepositPercent));
  const save = useMutation({ mutationFn: () => apiRequest("/settings/receipts", { method: "POST", body: { header, footer, defaultDepositPercent: Number(deposit) } }) });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{t("paymentTax")}</h1>
      <div className="flex gap-3 text-sm">
        <Link className="underline" href="/tax">{t("tax")}</Link>
        <Link className="underline" href="/payment-settings">{t("payments")}</Link>
      </div>
      <FormField id="receipt-header" label={t("receiptHeader")}><Input id="receipt-header" value={header} onChange={(event) => setHeader(event.target.value)} /></FormField>
      <FormField id="receipt-footer" label={t("receiptFooter")}><Input id="receipt-footer" value={footer} onChange={(event) => setFooter(event.target.value)} /></FormField>
      <FormField id="receipt-deposit" label={t("defaultDeposit")}><Input id="receipt-deposit" value={deposit} onChange={(event) => setDeposit(event.target.value)} /></FormField>
      <Button type="button" onClick={() => save.mutate()}>{t("save")}</Button>
      {save.isSuccess ? <p>{t("saved")}</p> : null}
    </div>
  );
}
