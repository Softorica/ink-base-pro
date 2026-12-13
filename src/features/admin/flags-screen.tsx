"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { AdminQuery, Field } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";

const schema = z.array(z.object({
  id: z.string(),
  name: z.string(),
  mode: z.string(),
  percent: z.number(),
  plans: z.array(z.string()),
  tenants: z.array(z.string()),
  history: z.array(z.object({ at: z.string(), reason: z.string(), after: z.string() })),
}));

function FlagCard({ flag }: { flag: z.infer<typeof schema>[number] }) {
  const t = useTranslations("ops");
  const client = useQueryClient();
  const [mode, setMode] = useState(flag.mode);
  const [percent, setPercent] = useState(String(flag.percent));
  const [plans, setPlans] = useState(flag.plans.join(", "));
  const [tenants, setTenants] = useState(flag.tenants.join(", "));
  const [reason, setReason] = useState("");
  const run = useMutation({
    mutationFn: () => apiRequest(`/admin/flags/${flag.id}`, { method: "POST", body: { mode, percent, plans, tenants, reason } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["admin", "flags"] }),
  });
  const message = run.error instanceof ApiError ? run.error.message : "";
  return (
    <article aria-label={flag.name} className="space-y-2 rounded-md border border-border p-3">
      <h2 className="font-medium">{flag.name}</h2>
      <label className="block text-sm">{t("rollout")}
        <select className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1" value={mode} onChange={(event) => setMode(event.target.value)}>
          <option value="on">{t("on")}</option>
          <option value="off">{t("off")}</option>
          <option value="percent">{t("percent")}</option>
          <option value="list">{t("list")}</option>
        </select>
      </label>
      <Field label={t("percent")} value={percent} onChange={setPercent} />
      <Field label={t("plans")} value={plans} onChange={setPlans} />
      <Field label={t("tenants")} value={tenants} onChange={setTenants} />
      <Field label={t("reason")} value={reason} onChange={setReason} />
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate()}>{t("update")}</button>
      <ul>{flag.history.map((item) => <li key={item.at}>{`${item.after} · ${item.reason}`}</li>)}</ul>
    </article>
  );
}

export function FlagsScreen() {
  const t = useTranslations("ops");
  const query = useQuery({ queryKey: ["admin", "flags"], queryFn: () => apiRequest("/admin/flags").then((result) => schema.parse(result.data)) });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("flags")}</h1>
      <AdminQuery query={query}>
        {(flags) => <div className="grid gap-4 lg:grid-cols-2">{flags.map((flag) => <FlagCard key={flag.id} flag={flag} />)}</div>}
      </AdminQuery>
    </div>
  );
}
