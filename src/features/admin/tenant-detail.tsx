"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { AdminQuery } from "@/features/admin/admin-state";
import { TenantActions } from "@/features/admin/tenant-actions";
import { apiRequest } from "@/lib/api/client";

const schema = z.object({
  id: z.string(),
  name: z.string(),
  tenantState: z.string(),
  plan: z.string(),
  subscription: z.string(),
  renewalOn: z.string(),
  usage: z.object({ clients: z.number(), bookings: z.number(), seats: z.number(), branches: z.number() }),
  quotas: z.object({ seats: z.number(), branches: z.number() }),
  supportFlags: z.array(z.string()),
  connectStatus: z.string(),
  actions: z.array(z.object({ id: z.string(), action: z.string(), reason: z.string() })),
});

export function TenantDetail({ id }: { id: string }) {
  const t = useTranslations("admin");
  const connect = useTranslations("connect");
  const query = useQuery({
    queryKey: ["admin", "tenant", id],
    queryFn: () => apiRequest(`/admin/tenants/${id}`).then((result) => schema.parse(result.data)),
  });
  return (
    <AdminQuery query={query}>
      {(view) => (
        <div className="space-y-4">
          <h1 className="text-xl font-semibold">{view.name}</h1>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div><dt>{t("plan")}</dt><dd>{view.plan}</dd></div>
            <div><dt>{t("subscription")}</dt><dd>{`${view.subscription} · ${view.renewalOn}`}</dd></div>
            <div><dt>{t("usage")}</dt><dd>{`${view.usage.clients} / ${view.usage.bookings} / ${view.usage.seats} / ${view.usage.branches}`}</dd></div>
            <div><dt>{t("quotas")}</dt><dd>{`${view.usage.seats} / ${view.quotas.seats} · ${view.usage.branches} / ${view.quotas.branches}`}</dd></div>
            <div><dt>{t("flags")}</dt><dd>{view.supportFlags.join(", ") || t("none")}</dd></div>
            <div><dt>{t("connect")}</dt><dd>{connect(view.connectStatus as "not_started")}</dd></div>
          </dl>
          <TenantActions id={view.id} tenantState={view.tenantState} />
          <section aria-label={t("recent")}>
            <h2 className="font-medium">{t("recent")}</h2>
            <ul>{view.actions.map((item) => <li key={item.id}>{`${item.action} · ${item.reason}`}</li>)}</ul>
          </section>
        </div>
      )}
    </AdminQuery>
  );
}
