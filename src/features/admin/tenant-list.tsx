"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { z } from "zod";

import { AdminQuery, Field } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";

const schema = z.array(z.object({
  id: z.string(),
  name: z.string(),
  tenantState: z.string(),
  plan: z.string(),
  subscription: z.string(),
}));

export function TenantList() {
  const t = useTranslations("admin");
  const [q, setQ] = useState("");
  const [state, setState] = useState("");
  const query = useQuery({
    queryKey: ["admin", "tenants", q, state],
    queryFn: () => apiRequest(`/admin/tenants?q=${encodeURIComponent(q)}&state=${encodeURIComponent(state)}`).then((result) => schema.parse(result.data)),
  });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("tenants")}</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("search")} value={q} onChange={setQ} />
        <label className="block text-sm">
          {t("filter")}
          <select className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1" value={state} onChange={(event) => setState(event.target.value)}>
            <option value="">{t("all")}</option>
            <option value="active">{t("active")}</option>
            <option value="trial">{t("trial")}</option>
            <option value="suspended">{t("suspended")}</option>
          </select>
        </label>
      </div>
      <AdminQuery query={query}>
        {(rows) => rows.length === 0 ? <p>{t("noTenants")}</p> : (
          <ul className="divide-y divide-border rounded-md border border-border">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                <Link href={`/admin/tenants/${row.id}`}>{row.name}</Link>
                <span className="text-sm text-muted-foreground">{`${row.plan} · ${row.tenantState} · ${row.subscription}`}</span>
              </li>
            ))}
          </ul>
        )}
      </AdminQuery>
    </div>
  );
}
