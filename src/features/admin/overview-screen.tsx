"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";

const schema = z.object({
  tenants: z.object({ active: z.number(), trial: z.number(), suspended: z.number() }),
  plans: z.array(z.object({ name: z.string(), count: z.number() })),
  mrr: z.string(),
  incidents: z.number(),
  queue: z.number(),
  actions: z.array(z.object({ id: z.string(), action: z.string(), reason: z.string() })),
});

function load() {
  return apiRequest("/admin/overview").then((result) => schema.parse(result.data));
}

export function OverviewScreen() {
  const t = useTranslations("admin");
  const query = useQuery({ queryKey: ["admin", "overview"], queryFn: load });
  return (
    <AdminQuery query={query}>
      {(view) => (
        <div className="space-y-4">
          <h1 className="text-xl font-semibold">{t("overview")}</h1>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <li className="rounded-md border border-border p-4">{t("active")} {view.tenants.active}</li>
            <li className="rounded-md border border-border p-4">{t("trial")} {view.tenants.trial}</li>
            <li className="rounded-md border border-border p-4">{t("suspended")} {view.tenants.suspended}</li>
            <li className="rounded-md border border-border p-4">{t("mrr")} {view.mrr}</li>
            <li className="rounded-md border border-border p-4">{t("incidents")} {view.incidents}</li>
            <li className="rounded-md border border-border p-4">{t("queue")} {view.queue}</li>
          </ul>
          <ul className="text-sm">
            {view.plans.map((plan) => <li key={plan.name}>{`${plan.name} ${plan.count}`}</li>)}
          </ul>
          <section aria-label={t("recent")}>
            <h2 className="font-medium">{t("recent")}</h2>
            {view.actions.length === 0 ? <p>{t("noActions")}</p> : null}
            <ul>
              {view.actions.map((item) => <li key={item.id}>{`${item.action} · ${item.reason}`}</li>)}
            </ul>
          </section>
        </div>
      )}
    </AdminQuery>
  );
}
