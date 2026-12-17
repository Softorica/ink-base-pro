"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type View = { domain: string; fromAddress: string; replyTo: string; status: string; fallback: string; sender: string; spf: string; dkim: string; cname: string };

export function DomainScreen() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["settings", "domain"], queryFn: () => apiRequest<View>("/settings/domain").then((result) => result.data) });
  if (!can(role, "studio.identity", organizationId)) return <PermissionDenied />;
  return <AdminQuery query={query}>{(view) => <Editor view={view} />}</AdminQuery>;
}

function Editor({ view }: { view: View }) {
  const t = useTranslations("settings");
  const client = useQueryClient();
  const [domain, setDomain] = useState(view.domain);
  const [fromAddress, setFromAddress] = useState(view.fromAddress);
  const [replyTo, setReplyTo] = useState(view.replyTo);
  const [status, setStatus] = useState(view.status);
  const [from, setFrom] = useState("");
  const save = useMutation({
    mutationFn: () => apiRequest("/settings/domain", { method: "POST", body: { domain, fromAddress, replyTo, status } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["settings", "domain"] }),
  });
  const test = useMutation({
    mutationFn: (bounce: boolean) => apiRequest<{ from: string }>("/settings/domain/test", { method: "POST", body: { bounce } }),
    onSuccess: (result) => setFrom(result.data.from),
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{t("domain")}</h1>
      <FormField id="mail-domain" label={t("sendingDomain")}><Input id="mail-domain" value={domain} onChange={(event) => setDomain(event.target.value)} /></FormField>
      <FormField id="mail-from" label={t("fromAddress")}><Input id="mail-from" value={fromAddress} onChange={(event) => setFromAddress(event.target.value)} /></FormField>
      <FormField id="mail-reply" label={t("replyTo")}><Input id="mail-reply" value={replyTo} onChange={(event) => setReplyTo(event.target.value)} /></FormField>
      <FormField id="mail-status" label={t("verification")}>
        <select id="mail-status" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="unverified">{t("unverified")}</option>
          <option value="dns">{t("dns")}</option>
          <option value="spf">{t("spf")}</option>
          <option value="dkim">{t("dkim")}</option>
          <option value="verified">{t("verified")}</option>
        </select>
      </FormField>
      <p className="text-sm">{view.spf}</p>
      <p className="text-sm">{view.dkim}</p>
      <p className="text-sm">{view.cname}</p>
      <p className="text-sm">{`${t("fallback")} ${view.fallback}`}</p>
      <p className="text-sm">{`${t("sender")} ${view.sender}`}</p>
      {from ? <p>{`${t("testFrom")} ${from}`}</p> : null}
      {save.isSuccess ? <p>{t("saved")}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => save.mutate()}>{t("save")}</Button>
        <Button type="button" variant="outline" onClick={() => test.mutate(false)}>{t("sendTest")}</Button>
        <Button type="button" variant="outline" onClick={() => test.mutate(true)}>{t("bounce")}</Button>
      </div>
    </div>
  );
}
