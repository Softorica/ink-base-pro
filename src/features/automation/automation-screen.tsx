"use client";

import { useState } from "react";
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
      <h1 className="text-xl font-semibold">Automation</h1>
      <section>
        <h2 className="font-medium">Automation list</h2>
        <ul>{view.rules.map((item) => <li key={item.id}><button type="button" onClick={() => setRuleId(item.id)}>{`${item.name} · ${item.status}`}</button></li>)}</ul>
      </section>
      <section className="space-y-2" aria-label="Rule builder">
        <h2 className="font-medium">Rule builder</h2>
        <FormField id="rule-event" label="Event"><Input id="rule-event" value={rule?.event ?? ""} readOnly /></FormField>
        <FormField id="rule-conditions" label="Conditions"><Input id="rule-conditions" value={conditions} onChange={(event) => setConditions(event.target.value)} /></FormField>
        <FormField id="rule-delay" label="Delay hours"><Input id="rule-delay" value={delay} onChange={(event) => setDelay(event.target.value)} /></FormField>
        <FormField id="rule-template" label="Template"><select id="rule-template" className="h-9 w-full rounded-md border px-2 text-sm" value={templateEvent} onChange={(event) => setTemplateEvent(event.target.value)}>{view.templates.map((item) => <option key={item}>{item}</option>)}</select></FormField>
        <FormField id="rule-channel" label="Channel"><select id="rule-channel" className="h-9 w-full rounded-md border px-2 text-sm" value={channel} onChange={(event) => setChannel(event.target.value)}><option value="email">Email</option><option value="in-app">In-app</option></select></FormField>
        <FormField id="rule-stop" label="Stop condition"><Input id="rule-stop" value={stopCondition} onChange={(event) => setStopCondition(event.target.value)} /></FormField>
        <FormField id="rule-client" label="Client"><select id="rule-client" className="h-9 w-full rounded-md border px-2 text-sm" value={clientId} onChange={(event) => setClientId(event.target.value)}>{view.clients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
        {error ? <p role="alert">{error}</p> : null}
        {test.isSuccess ? <p>Test sent</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => save.mutate("draft")}>Save draft</Button>
          <Button type="button" variant="outline" onClick={() => test.mutate()}>Test</Button>
          <Button type="button" onClick={() => save.mutate("enabled")}>Enable</Button>
          <Button type="button" variant="outline" onClick={() => save.mutate("paused")}>Pause</Button>
        </div>
      </section>
      <section>
        <h2 className="font-medium">Execution history</h2>
        <ul>{view.executions.map((item) => <li key={item.id}>{`${item.summary} · ${item.status}${item.bookingId ? ` · ${item.bookingId}` : ""}`}</li>)}</ul>
      </section>
    </div>
  );
}
