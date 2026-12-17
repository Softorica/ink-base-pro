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
import { notifySaved } from "@/lib/feedback";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type Template = { event: string; subject: string; body: string; version: number; status: string; emailOn: boolean; inAppOn: boolean; transactional: boolean };
type View = { templates: Template[]; deliveries: { id: string; event: string; status: string; summary: string }[]; clients: { id: string; name: string }[]; preview: string; notificationsEnabled: boolean };

export function NotificationsScreen() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["settings", "notifications"], queryFn: () => apiRequest<View>("/settings/notifications").then((result) => result.data) });
  if (!can(role, "studio.notifications", organizationId)) return <PermissionDenied />;
  return <AdminQuery query={query}>{(view) => <Editor view={view} />}</AdminQuery>;
}

function Editor({ view }: { view: View }) {
  const t = useTranslations("settings");
  const client = useQueryClient();
  const [event, setEvent] = useState(view.templates[0]?.event ?? "booking-confirmed");
  const current = view.templates.find((item) => item.event === event) ?? view.templates[0];
  const [body, setBody] = useState(current?.body ?? "");
  const [clientId, setClientId] = useState(view.clients[0]?.id ?? "");
  const [error, setError] = useState("");
  const [enabled, setEnabled] = useState(view.notificationsEnabled);
  const save = useMutation({
    mutationFn: (publish: boolean) => apiRequest("/settings/notifications", { method: "POST", body: { event, body, publish, emailOn: true, inAppOn: true, enableNotifications: enabled } }),
    onSuccess: () => {
      setError("");
      notifySaved(t("saved"));
      void client.invalidateQueries({ queryKey: ["settings", "notifications"] });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  const send = useMutation({
    mutationFn: () => apiRequest("/settings/notifications/test", { method: "POST", body: { event, clientId } }),
    onSuccess: () => setError(""),
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{t("notifications")}</h1>
      <FormField id="notice-event" label={t("event")}>
        <select id="notice-event" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={event} onChange={(item) => { setEvent(item.target.value); setBody(view.templates.find((row) => row.event === item.target.value)?.body ?? ""); }}>
          {view.templates.map((item) => <option key={item.event} value={item.event}>{item.event}</option>)}
        </select>
      </FormField>
      <p className="text-sm">{current?.transactional ? t("transactional") : t("marketing")}</p>
      <FormField id="notice-body" label={t("template")}><Input id="notice-body" value={body} onChange={(item) => setBody(item.target.value)} /></FormField>
      <section aria-label={t("templatePreview")}><h2 className="font-medium">{t("templatePreview")}</h2><p>{body.includes("{{") ? view.preview : body}</p></section>
      <label className="flex items-center gap-2 text-sm" htmlFor="notice-enabled">
        <input id="notice-enabled" type="checkbox" className="size-4" checked={enabled} onChange={(item) => setEnabled(item.target.checked)} />
        {t("enableNotifications")}
      </label>
      {error ? <p role="alert">{error}</p> : null}
      {save.isSuccess ? <p>{t("saved")}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => save.mutate(true)}>{t("publish")}</Button>
        <FormField id="notice-client" label={t("client")}>
          <select id="notice-client" className="h-9 rounded-md border border-input bg-transparent px-2 text-sm" value={clientId} onChange={(item) => setClientId(item.target.value)}>
            {view.clients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </FormField>
        <Button type="button" variant="outline" onClick={() => send.mutate()}>{t("sendTest")}</Button>
      </div>
      {send.isSuccess ? <p>{t("sent")}</p> : null}
      <h2 className="font-medium">{t("logs")}</h2>
      <ul>{view.deliveries.map((item) => <li key={item.id} className="text-sm">{`${item.event} · ${item.status} · ${item.summary}`}</li>)}</ul>
    </div>
  );
}
