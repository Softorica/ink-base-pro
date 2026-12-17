"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type View = {
  integrations: { id: string; provider: string; connected: boolean; scopes: string[] }[];
  keys: { id: string; name: string; prefix: string; revoked: boolean }[];
  hooks: { id: string; url: string; status: string; attempts: number }[];
  note: string;
};

export function IntegrationsScreen() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["settings", "integrations"], queryFn: () => apiRequest<View>("/settings/integrations").then((result) => result.data) });
  if (!can(role, "studio.identity", organizationId)) return <PermissionDenied />;
  return <AdminQuery query={query}>{(view) => <Editor view={view} />}</AdminQuery>;
}

function Editor({ view }: { view: View }) {
  const t = useTranslations("settings");
  const client = useQueryClient();
  const [secret, setSecret] = useState("");
  const act = useMutation({
    mutationFn: (body: Record<string, unknown>) => apiRequest<{ secret?: string }>("/settings/integrations", { method: "POST", body }),
    onSuccess: (result) => {
      setSecret(result.data.secret ?? "");
      void client.invalidateQueries({ queryKey: ["settings", "integrations"] });
    },
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{t("integrations")}</h1>
      <ul className="space-y-2">
        {view.integrations.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-2 text-sm">
            <span>{`${item.provider} · ${item.connected ? t("connected") : t("disconnected")} · ${item.scopes.join(", ")}`}</span>
            <Button type="button" variant="outline" onClick={() => act.mutate({ intent: "connect", id: item.id, connected: !item.connected })}>{item.connected ? t("disconnect") : t("connect")}</Button>
          </li>
        ))}
      </ul>
      <h2 className="font-medium">{t("apiKeys")}</h2>
      {secret ? <p role="status">{`${t("secretOnce")} ${secret}`}</p> : null}
      <ul>{view.keys.map((item) => <li key={item.id} className="text-sm">{`${item.name} · ${item.prefix}${item.revoked ? " · revoked" : ""}`}</li>)}</ul>
      <Button type="button" onClick={() => act.mutate({ intent: "key", name: "New key" })}>{t("createKey")}</Button>
      <h2 className="font-medium">{t("webhooks")}</h2>
      <p className="text-sm">{view.note}</p>
      <ul>
        {view.hooks.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-2 text-sm">
            <span>{`${item.url} · ${item.status} · ${item.attempts}`}</span>
            <Button type="button" variant="outline" onClick={() => act.mutate({ intent: "retry", id: item.id })}>{t("retry")}</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
