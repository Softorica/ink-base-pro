"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { ChartFrame } from "@/components/shared/charts/chart-frame";
import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

const schema = z.object({
  providers: z.array(z.object({ name: z.string(), status: z.string() })),
  webhooks: z.array(z.object({ id: z.string(), provider: z.string(), status: z.string(), attempts: z.number(), summary: z.string(), at: z.string() })),
  costMinor: z.number(),
  trend: z.array(z.object({ day: z.string(), delivered: z.number(), failed: z.number() })),
});

export function MonitoringScreen() {
  const t = useTranslations("ops");
  const [status, setStatus] = useState("");
  const [provider, setProvider] = useState("");
  const [open, setOpen] = useState("");
  const query = useQuery({ queryKey: ["admin", "monitoring"], queryFn: () => apiRequest("/admin/monitoring").then((result) => schema.parse(result.data)) });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("monitoring")}</h1>
      <AdminQuery query={query}>
        {(view) => {
          const rows = view.webhooks.filter((item) => (!status || item.status === status) && (!provider || item.provider === provider));
          const current = rows.find((item) => item.id === open) ?? null;
          return (
            <>
              <ul className="grid gap-3 sm:grid-cols-3">
                {view.providers.map((item) => <li key={item.name} className="rounded-md border border-border p-3">{`${item.name} · ${item.status}`}</li>)}
              </ul>
              <p>{`${t("cost")} ${formatMinor(view.costMinor, "USD")}`}</p>
              <ChartFrame label={t("trend")} data={view.trend} xKey="day" series={[{ key: "delivered", label: t("delivered") }, { key: "failed", label: t("failed") }]} kind="line" scale="integer" />
              <div className="flex flex-wrap gap-2">
                <label className="text-sm">{t("status")}<select className="ml-2 rounded-md border border-border bg-background px-2 py-1" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">{t("all")}</option><option value="delivered">{t("delivered")}</option><option value="failed">{t("failed")}</option><option value="retrying">{t("retrying")}</option></select></label>
                <label className="text-sm">{t("provider")}<select className="ml-2 rounded-md border border-border bg-background px-2 py-1" value={provider} onChange={(event) => setProvider(event.target.value)}><option value="">{t("all")}</option><option value="payments">{t("payments")}</option><option value="email">{t("email")}</option><option value="notifications">{t("notifications")}</option></select></label>
              </div>
              <ul className="space-y-2">
                {rows.map((item) => (
                  <li key={item.id} className="rounded-md border border-border p-3">
                    <p>{`${item.provider} · ${item.status} · ${item.attempts}`}</p>
                    <button type="button" className="mt-2 rounded-md border border-border px-3 py-1" onClick={() => setOpen(item.id)}>{t("investigate")}</button>
                  </li>
                ))}
              </ul>
              {current ? <section aria-label={t("investigate")} className="rounded-md border border-border p-3"><h2 className="font-medium">{t("investigate")}</h2><p>{current.summary}</p><p>{`${t("attempts")} ${current.attempts}`}</p></section> : null}
            </>
          );
        }}
      </AdminQuery>
    </div>
  );
}
