"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";

const schema = z.object({
  rows: z.array(z.object({
    id: z.string(),
    tenant: z.string(),
    plan: z.string(),
    price: z.string(),
    status: z.string(),
    renewalOn: z.string(),
    dunning: z.boolean(),
  })),
  paidCount: z.number(),
  paid: z.string(),
});

export function SubscriptionsScreen() {
  const t = useTranslations("admin");
  const query = useQuery({ queryKey: ["admin", "subscriptions"], queryFn: () => apiRequest("/admin/subscriptions").then((result) => schema.parse(result.data)) });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("subscriptions")}</h1>
      <AdminQuery query={query}>
        {(view) => (
          <>
            <p>{`${t("billing")} ${view.paid} · ${view.paidCount}`}</p>
            <ul className="divide-y divide-border rounded-md border border-border">
              {view.rows.map((row) => (
                <li key={row.id} className="px-3 py-2 text-sm">{`${row.tenant} · ${row.plan} · ${row.price} · ${row.status} · ${row.renewalOn}${row.dunning ? ` · ${t("dunning")}` : ""}`}</li>
              ))}
            </ul>
          </>
        )}
      </AdminQuery>
    </div>
  );
}
