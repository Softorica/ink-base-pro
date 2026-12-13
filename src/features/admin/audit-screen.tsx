"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { SectionTabs } from "@/components/shared/section-tabs";
import { AdminQuery, Field } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";

const entrySchema = z.array(z.object({ id: z.string(), actorId: z.string(), role: z.string(), tenantId: z.string(), action: z.string(), reason: z.string(), at: z.string() }));
const queueSchema = z.object({
  requests: z.array(z.object({ id: z.string(), source: z.string(), kind: z.string(), subject: z.string(), status: z.string() })),
  retention: z.array(z.object({ id: z.string(), label: z.string(), months: z.number() })),
  reviews: z.array(z.object({ id: z.string(), name: z.string(), role: z.string(), reviewedOn: z.string() })),
});

export function AuditScreen() {
  const t = useTranslations("ops");
  const [tab, setTab] = useState("explorer");
  const tabs = [
    { id: "explorer", label: t("explorer") },
    { id: "requests", label: t("requests") },
    { id: "retention", label: t("retention") },
    { id: "reviews", label: t("reviews") },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("audit")}</h1>
      <SectionTabs label={t("audit")} tabs={tabs.map((item) => ({ ...item, current: tab === item.id, onSelect: () => setTab(item.id) }))} />
      {tab === "explorer" ? <Explorer /> : <Queue tab={tab} />}
    </div>
  );
}

function Explorer() {
  const t = useTranslations("ops");
  const [actor, setActor] = useState("");
  const [tenant, setTenant] = useState("");
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");
  const [reason, setReason] = useState("");
  const [search, setSearch] = useState({ actor: "", tenant: "", action: "", from: "", reason: "" });
  const query = useQuery({
    queryKey: ["admin", "audit", search],
    queryFn: () => apiRequest(`/admin/audit?actor=${encodeURIComponent(search.actor)}&tenant=${encodeURIComponent(search.tenant)}&action=${encodeURIComponent(search.action)}&from=${encodeURIComponent(search.from)}&reason=${encodeURIComponent(search.reason)}`).then((result) => entrySchema.parse(result.data)),
  });
  const message = query.error instanceof ApiError ? query.error.message : "";
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label={t("actor")} value={actor} onChange={setActor} />
        <div className="block text-sm"><label htmlFor="audit-tenant">{t("tenant")}</label><select id="audit-tenant" className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1" value={tenant} onChange={(event) => setTenant(event.target.value)}><option value="">{t("all")}</option><option value="org_northline">Northline Ink</option><option value="org_harbor">Harbor & Co.</option></select></div>
        <div className="block text-sm"><label htmlFor="audit-action">{t("action")}</label><select id="audit-action" className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1" value={action} onChange={(event) => setAction(event.target.value)}><option value="">{t("all")}</option><option value="refund">refund</option><option value="cross-tenant">cross-tenant</option><option value="tax-publish">tax-publish</option><option value="data-request">data-request</option></select></div>
        <Field label={t("from")} value={from} onChange={setFrom} />
        <Field label={t("reason")} value={reason} onChange={setReason} />
      </div>
      <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => setSearch({ actor, tenant, action, from, reason })}>{t("apply")}</button>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <AdminQuery query={query}>
        {(rows) => rows.length === 0 ? <p>{t("empty")}</p> : <ul>{rows.map((item) => <li key={item.id}>{`${item.action} · ${item.reason}`}</li>)}</ul>}
      </AdminQuery>
    </div>
  );
}

function Queue({ tab }: { tab: string }) {
  const t = useTranslations("ops");
  const client = useQueryClient();
  const [reason, setReason] = useState("");
  const [months, setMonths] = useState("24");
  const query = useQuery({ queryKey: ["admin", "audit-queue"], queryFn: () => apiRequest("/admin/audit/queue").then((result) => queueSchema.parse(result.data)) });
  const run = useMutation({
    mutationFn: (path: string) => apiRequest(path, { method: "POST", body: { reason, months } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["admin", "audit-queue"] }),
  });
  const message = run.error instanceof ApiError ? run.error.message : "";
  return (
    <AdminQuery query={query}>
      {(view) => (
        <div className="space-y-3">
          <Field label={t("reason")} value={reason} onChange={setReason} />
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
          {tab === "requests" ? view.requests.map((item) => (
            <article key={item.id} aria-label={item.subject} className="space-y-2 rounded-md border border-border p-3">
              <h2 className="font-medium">{item.subject}</h2>
              <p>{`${item.source} · ${item.kind} · ${item.status}`}</p>
              <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate(`/admin/audit/${item.id}/approve`)}>{t("approve")}</button>
              <button type="button" className="ml-2 rounded-md border border-border px-3 py-1" onClick={() => run.mutate(`/admin/audit/${item.id}/reject`)}>{t("reject")}</button>
              <button type="button" className="ml-2 rounded-md border border-border px-3 py-1" onClick={() => run.mutate(`/admin/audit/${item.id}/complete`)}>{t("complete")}</button>
            </article>
          )) : null}
          {tab === "retention" ? view.retention.map((item) => (
            <article key={item.id} className="space-y-2 rounded-md border border-border p-3">
              <h2 className="font-medium">{item.label}</h2>
              <p>{`${item.months}`}</p>
              <Field label={t("months")} value={months} onChange={setMonths} />
              <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate(`/admin/audit/${item.id}/retention`)}>{t("save")}</button>
            </article>
          )) : null}
          {tab === "reviews" ? view.reviews.map((item) => (
            <article key={item.id} className="space-y-2 rounded-md border border-border p-3">
              <h2 className="font-medium">{item.name}</h2>
              <p>{`${item.role} · ${item.reviewedOn}`}</p>
              <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate(`/admin/audit/${item.id}/review`)}>{t("markReviewed")}</button>
            </article>
          )) : null}
        </div>
      )}
    </AdminQuery>
  );
}
