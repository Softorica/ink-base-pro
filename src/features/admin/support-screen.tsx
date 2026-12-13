"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { SectionTabs } from "@/components/shared/section-tabs";
import { AdminQuery, Field } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";

const schema = z.object({
  tickets: z.array(z.object({
    id: z.string(),
    subject: z.string(),
    status: z.string(),
    priority: z.string(),
    dueAt: z.string(),
    messages: z.array(z.object({ at: z.string(), author: z.string(), body: z.string() })),
  })),
  incidents: z.array(z.object({ id: z.string(), title: z.string(), status: z.string(), uptime: z.string() })),
  steps: z.array(z.object({ id: z.string(), label: z.string(), done: z.boolean() })),
});

function load() {
  return apiRequest("/admin/support").then((result) => schema.parse(result.data));
}

export function SupportScreen() {
  const t = useTranslations("ops");
  const [tab, setTab] = useState("center");
  const query = useQuery({ queryKey: ["admin", "support"], queryFn: load });
  const tabs = [
    { id: "center", label: t("center") },
    { id: "incidents", label: t("incidents") },
    { id: "recovery", label: t("recovery") },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("support")}</h1>
      <SectionTabs label={t("support")} tabs={tabs.map((item) => ({ ...item, current: tab === item.id, onSelect: () => setTab(item.id) }))} />
      <AdminQuery query={query}>
        {(view) => tab === "incidents" ? <IncidentList rows={view.incidents} /> : tab === "recovery" ? <RecoveryList steps={view.steps} /> : <TicketDesk tickets={view.tickets} />}
      </AdminQuery>
    </div>
  );
}

function TicketDesk({ tickets }: { tickets: z.infer<typeof schema>["tickets"] }) {
  const t = useTranslations("ops");
  const client = useQueryClient();
  const [id, setId] = useState(tickets[0]?.id ?? "");
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("resolved");
  const [reason, setReason] = useState("");
  const ticket = tickets.find((item) => item.id === id) ?? tickets[0];
  const run = useMutation({
    mutationFn: () => apiRequest(`/admin/support/${ticket?.id}/reply`, { method: "POST", body: { reply, status, reason } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["admin", "support"] }),
  });
  const message = run.error instanceof ApiError ? run.error.message : "";
  if (!ticket) return <p>{t("empty")}</p>;
  return (
    <div className="space-y-3">
      <label className="block text-sm">{t("ticket")}<select className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1" value={ticket.id} onChange={(event) => setId(event.target.value)}>{tickets.map((item) => <option key={item.id} value={item.id}>{item.subject}</option>)}</select></label>
      <p>{`${ticket.priority} · ${ticket.status} · ${t("due")} ${ticket.dueAt.slice(0, 10)}`}</p>
      <ul>{ticket.messages.map((item) => <li key={item.at}>{`${item.author}: ${item.body}`}</li>)}</ul>
      <Field label={t("reply")} value={reply} onChange={setReply} />
      <label className="block text-sm">{t("status")}<select className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1" value={status} onChange={(event) => setStatus(event.target.value)}><option value="open">{t("open")}</option><option value="pending">{t("pending")}</option><option value="resolved">{t("resolved")}</option></select></label>
      <Field label={t("reason")} value={reason} onChange={setReason} />
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate()}>{t("save")}</button>
    </div>
  );
}

function IncidentList({ rows }: { rows: z.infer<typeof schema>["incidents"] }) {
  return <ul className="space-y-2">{rows.map((item) => <li key={item.id} className="rounded-md border border-border p-3">{`${item.title} · ${item.status} · ${item.uptime}`}</li>)}</ul>;
}

function RecoveryList({ steps }: { steps: z.infer<typeof schema>["steps"] }) {
  const t = useTranslations("ops");
  const client = useQueryClient();
  const [reason, setReason] = useState("");
  const run = useMutation({
    mutationFn: (id: string) => apiRequest(`/admin/support/${id}/tick`, { method: "POST", body: { reason } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["admin", "support"] }),
  });
  return (
    <div className="space-y-3">
      <Field label={t("reason")} value={reason} onChange={setReason} />
      <ul className="space-y-2">
        {steps.map((step) => (
          <li key={step.id}><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={step.done} onChange={() => run.mutate(step.id)} />{step.label}</label></li>
        ))}
      </ul>
    </div>
  );
}
