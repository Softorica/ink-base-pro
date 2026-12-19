"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type Rule = { id: string; name: string; event: string; conditions: string; delayHours: number; templateEvent: string; channel: string; stopCondition: string; status: string; marketing: boolean };
type View = { rules: Rule[]; executions: { id: string; ruleId: string; bookingId: string; status: string; summary: string }[]; templates: string[]; clients: { id: string; name: string }[]; events: string[] };

export function AutomationScreen() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["automation"], queryFn: () => apiRequest<View>("/automation").then((result) => result.data) });
  if (!can(role, "studio.marketing", organizationId)) return <PermissionDenied />;
  return <AdminQuery query={query}>{(view) => <Editor view={view} />}</AdminQuery>;
}

function Editor({ view }: { view: View }) {
  const t = useTranslations("marketing");
  const client = useQueryClient();
  const [ruleId, setRuleId] = useState(view.rules[0]?.id ?? "");
  const rule = view.rules.find((item) => item.id === ruleId) ?? view.rules[0];
  const [conditions, setConditions] = useState(rule?.conditions ?? "");
  const [delay, setDelay] = useState(String(rule?.delayHours ?? 0));
  const [templateEvent, setTemplateEvent] = useState(rule?.templateEvent ?? "reminder");
  const [channel, setChannel] = useState(rule?.channel ?? "email");
  const [stopCondition, setStopCondition] = useState(rule?.stopCondition ?? "booking-cancelled");
  const [clientId, setClientId] = useState(view.clients[0]?.id ?? "");
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: (status: string) => apiRequest("/automation", { method: "POST", body: { id: rule?.id, name: rule?.name, event: rule?.event, conditions, delayHours: Number(delay), templateEvent, channel, stopCondition, status, marketing: rule?.marketing } }),
    onSuccess: () => {
      setError("");
      void client.invalidateQueries({ queryKey: ["automation"] });
    },
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  const test = useMutation({
    mutationFn: () => apiRequest("/automation/test", { method: "POST", body: { id: rule?.id, clientId } }),
    onSuccess: () => {
      setError("");
      void client.invalidateQueries({ queryKey: ["automation"] });
    },
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <section>
        <h2 className="font-medium">{t("list")}</h2>
        <ul className="grid gap-2">{view.rules.map((item) => <li key={item.id}><button type="button" className={item.id === rule?.id ? "flex w-full items-center justify-between gap-3 rounded-lg border border-primary bg-card p-3 text-left" : "flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 text-left"} onClick={() => setRuleId(item.id)}><span>{`${item.name} · ${item.status}`}</span><span aria-hidden="true" className={item.status === "paused" || item.status === "draft" ? "h-6 w-11 rounded-full bg-muted" : "h-6 w-11 rounded-full bg-primary"} /></button></li>)}</ul>
      </section>
      <section className="space-y-2" aria-label={t("builder")}>
        <h2 className="font-medium">{t("builder")}</h2>
        <FormField id="rule-event" label={t("event")}><Input id="rule-event" value={rule?.event ?? ""} readOnly /></FormField>
        <FormField id="rule-conditions" label={t("conditions")}><Input id="rule-conditions" value={conditions} onChange={(event) => setConditions(event.target.value)} /></FormField>
        <FormField id="rule-delay" label={t("delay")}><Input id="rule-delay" value={delay} onChange={(event) => setDelay(event.target.value)} /></FormField>
        <FormField id="rule-template" label={t("template")}><select id="rule-template" className="h-9 w-full rounded-md border px-2 text-sm" value={templateEvent} onChange={(event) => setTemplateEvent(event.target.value)}>{view.templates.map((item) => <option key={item}>{item}</option>)}</select></FormField>
        <FormField id="rule-channel" label={t("channel")}><select id="rule-channel" className="h-9 w-full rounded-md border px-2 text-sm" value={channel} onChange={(event) => setChannel(event.target.value)}><option value="email">{t("email")}</option><option value="in-app">{t("inApp")}</option></select></FormField>
        <FormField id="rule-stop" label={t("stop")}><Input id="rule-stop" value={stopCondition} onChange={(event) => setStopCondition(event.target.value)} /></FormField>
        <FormField id="rule-client" label={t("client")}><select id="rule-client" className="h-9 w-full rounded-md border px-2 text-sm" value={clientId} onChange={(event) => setClientId(event.target.value)}>{view.clients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
        {error ? <p role="alert">{error}</p> : null}
        {test.isSuccess ? <p>{t("testSent")}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => save.mutate("draft")}>{t("saveDraft")}</Button>
          <Button type="button" variant="outline" onClick={() => test.mutate()}>{t("test")}</Button>
          <Button type="button" onClick={() => save.mutate("enabled")}>{t("enable")}</Button>
          <Button type="button" variant="outline" onClick={() => save.mutate("paused")}>{t("pause")}</Button>
        </div>
      </section>
      <section>
        <h2 className="font-medium">{t("history")}</h2>
        <ul>{view.executions.map((item) => <li key={item.id}>{`${item.summary} · ${item.status}${item.bookingId ? ` · ${item.bookingId}` : ""}`}</li>)}</ul>
      </section>
    </div>
  );
}
