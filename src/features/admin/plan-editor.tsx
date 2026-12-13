"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { Field } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";

export function PlanEditor({ plan }: { plan: { id: string; name: string; seats: number; branches: number; trialDays: number; price: string; features: string } }) {
  const t = useTranslations("admin");
  const client = useQueryClient();
  const [name, setName] = useState(plan.name);
  const [seats, setSeats] = useState(String(plan.seats));
  const [branches, setBranches] = useState(String(plan.branches));
  const [trialDays, setTrialDays] = useState(String(plan.trialDays));
  const [price, setPrice] = useState(plan.price);
  const [features, setFeatures] = useState(plan.features);
  const [reason, setReason] = useState("");
  const [saved, setSaved] = useState(false);
  const run = useMutation({
    mutationFn: () => apiRequest("/admin/plans", { method: "POST", body: { planId: plan.id, name, seats, branches, trialDays, price, features, reason } }),
    onSuccess: () => {
      setSaved(true);
      void client.invalidateQueries({ queryKey: ["admin", "plans"] });
    },
  });
  const message = run.error instanceof ApiError ? run.error.message : "";
  return (
    <article aria-label={plan.name} className="space-y-2 rounded-md border border-border p-3">
      <h2 className="font-medium">{plan.name}</h2>
      <Field label={t("name")} value={name} onChange={setName} />
      <Field label={t("seats")} value={seats} onChange={setSeats} />
      <Field label={t("branches")} value={branches} onChange={setBranches} />
      <Field label={t("trialDays")} value={trialDays} onChange={setTrialDays} />
      <Field label={t("price")} value={price} onChange={setPrice} />
      <Field label={t("features")} value={features} onChange={setFeatures} />
      <Field label={t("reason")} value={reason} onChange={setReason} />
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {saved ? <p>{t("planSaved")}</p> : null}
      <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate()}>{t("savePlan")}</button>
    </article>
  );
}
