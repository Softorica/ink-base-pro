"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { Field } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";

export function TenantActions({ id, tenantState }: { id: string; tenantState: string }) {
  const t = useTranslations("admin");
  const client = useQueryClient();
  const [reason, setReason] = useState("");
  const [seats, setSeats] = useState("");
  const [feature, setFeature] = useState("");
  const [flag, setFlag] = useState("");
  const [days, setDays] = useState("3");
  const [accessReason, setAccessReason] = useState("");
  const [flagReason, setFlagReason] = useState("");
  const [seatReason, setSeatReason] = useState("");
  const [note, setNote] = useState("");
  const run = useMutation({
    mutationFn: (input: { path: string; body: Record<string, string> }) => apiRequest(`/admin/tenants/${id}/${input.path}`, { method: "POST", body: input.body }),
    onSuccess: (_data, input) => {
      setNote(input.path === "access" ? t("accessRecorded") : "");
      void client.invalidateQueries({ queryKey: ["admin", "tenant", id] });
    },
  });
  const message = run.error instanceof ApiError ? run.error.message : "";
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section aria-label={t("restrict")} className="space-y-2 rounded-md border border-border p-3">
        <h2 className="font-medium">{t("restrict")}</h2>
        <Field label={t("reason")} value={reason} onChange={setReason} />
        <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate({ path: tenantState === "suspended" ? "reactivate" : "suspend", body: { reason } })}>
          {tenantState === "suspended" ? t("reactivate") : t("suspend")}
        </button>
      </section>
      <section aria-label={t("entitlement")} className="space-y-2 rounded-md border border-border p-3">
        <h2 className="font-medium">{t("entitlement")}</h2>
        <Field label={t("seats")} value={seats} onChange={setSeats} />
        <Field label={t("feature")} value={feature} onChange={setFeature} />
        <Field label={t("reason")} value={seatReason} onChange={setSeatReason} />
        <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate({ path: "entitlement", body: { reason: seatReason, seatQuota: seats, feature } })}>{t("saveEntitlement")}</button>
      </section>
      <section aria-label={t("flag")} className="space-y-2 rounded-md border border-border p-3">
        <h2 className="font-medium">{t("flag")}</h2>
        <Field label={t("flag")} value={flag} onChange={setFlag} />
        <Field label={t("reason")} value={flagReason} onChange={setFlagReason} />
        <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate({ path: "flag", body: { reason: flagReason, flag } })}>{t("addFlag")}</button>
      </section>
      <section aria-label={t("access")} className="space-y-2 rounded-md border border-border p-3">
        <h2 className="font-medium">{t("access")}</h2>
        <Field label={t("days")} value={days} onChange={setDays} />
        <Field label={t("reason")} value={accessReason} onChange={setAccessReason} />
        <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate({ path: "access", body: { reason: accessReason, days } })}>{t("requestAccess")}</button>
        {note ? <p>{note}</p> : null}
      </section>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
    </div>
  );
}
