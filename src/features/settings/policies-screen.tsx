"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type View = {
  noticeHours: number;
  feeMinor: number;
  keepDeposit: boolean;
  dualControl: boolean;
  paymentRetentionMonths: number;
  forms: { id: string; name: string; required: boolean }[];
  requests: { id: string; subject: string; kind: string; status: string; legalHold: boolean }[];
  canExport: boolean;
};

export function PoliciesScreen() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["settings", "policies"], queryFn: () => apiRequest<View>("/settings/policies").then((result) => result.data) });
  if (!can(role, "studio.identity", organizationId)) return <PermissionDenied />;
  return <AdminQuery query={query}>{(view) => <Editor view={view} />}</AdminQuery>;
}

function Editor({ view }: { view: View }) {
  const t = useTranslations("settings");
  const client = useQueryClient();
  const [hours, setHours] = useState(String(view.noticeHours));
  const [dual, setDual] = useState(view.dualControl);
  const [keep, setKeep] = useState(view.keepDeposit);
  const [required, setRequired] = useState(view.forms.filter((item) => item.required).map((item) => item.id));
  const [message, setMessage] = useState("");
  const save = useMutation({
    mutationFn: () => apiRequest("/settings/policies", { method: "POST", body: { noticeHours: Number(hours), feeMinor: view.feeMinor, dualControl: dual, keepDeposit: keep, requiredTemplateIds: required, paymentRetentionMonths: view.paymentRetentionMonths } }),
    onSuccess: () => {
      setMessage(t("saved"));
      void client.invalidateQueries({ queryKey: ["settings", "policies"] });
    },
  });
  const act = useMutation({
    mutationFn: (input: { id: string; intent: "export" | "delete" }) => apiRequest<{ reason?: string; payments?: number }>(`/settings/privacy`, { method: "POST", body: input }),
    onSuccess: (result) => setMessage(result.data.reason ? `${result.data.reason} Payments kept: ${result.data.payments}` : t("saved")),
    onError: (reason) => setMessage(reason instanceof ApiError ? reason.message : ""),
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{t("policies")}</h1>
      <FormField id="policy-hours" label={t("noticeHours")}><Input id="policy-hours" value={hours} onChange={(event) => setHours(event.target.value)} /></FormField>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} /> {t("keepDeposit")}</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={dual} onChange={(event) => setDual(event.target.checked)} /> {t("dualControl")}</label>
      <fieldset>
        <legend className="text-sm font-medium">{t("requiredForms")}</legend>
        {view.forms.map((item) => (
          <label key={item.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={required.includes(item.id)} onChange={() => setRequired(required.includes(item.id) ? required.filter((id) => id !== item.id) : [...required, item.id])} />
            {item.name}
          </label>
        ))}
      </fieldset>
      <p className="text-sm">{`${t("retention")} ${view.paymentRetentionMonths}`}</p>
      <Button type="button" onClick={() => save.mutate()}>{t("save")}</Button>
      {message ? <p>{message}</p> : null}
      <ul className="space-y-2">
        {view.requests.map((item) => (
          <li key={item.id} className="text-sm">
            <span>{`${item.subject} · ${item.status}`}</span>
            {item.legalHold ? <p>{t("hold")}</p> : null}
            {view.canExport && item.kind === "export" ? <Button type="button" variant="outline" onClick={() => act.mutate({ id: item.id, intent: "export" })}>{t("export")}</Button> : null}
            {item.kind === "delete" && !item.legalHold ? <Button type="button" onClick={() => act.mutate({ id: item.id, intent: "delete" })}>{t("delete")}</Button> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
