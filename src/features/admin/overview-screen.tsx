"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { StatCard } from "@/components/shared/stat-card";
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
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <li><StatCard icon={<span className="text-xs">A</span>} label={t("active")} value={String(view.tenants.active)} /></li>
            <li><StatCard icon={<span className="text-xs">T</span>} label={t("trial")} value={String(view.tenants.trial)} /></li>
            <li><StatCard icon={<span className="text-xs">S</span>} label={t("suspended")} value={String(view.tenants.suspended)} /></li>
            <li><StatCard icon={<span className="text-xs">M</span>} label={t("mrr")} value={view.mrr} /></li>
            <li><StatCard icon={<span className="text-xs">I</span>} label={t("incidents")} value={String(view.incidents)} /></li>
            <li><StatCard icon={<span className="text-xs">Q</span>} label={t("queue")} value={String(view.queue)} /></li>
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
