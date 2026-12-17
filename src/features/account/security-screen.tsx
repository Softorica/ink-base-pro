"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";

const SESSION_KEY = "inkbase-browser-session";

type View = { mfaEnabled: boolean; secret: string; sessions: { id: string; label: string; revoked: boolean }[]; sessionId?: string; recoveryCodes?: string[] };

export function SecurityScreen() {
  const query = useQuery({
    queryKey: ["account", "security"],
    queryFn: async () => {
      const existing = window.sessionStorage.getItem(SESSION_KEY) ?? "";
      const registered = await apiRequest<View>("/account/sessions", { method: "POST", body: { sessionId: existing, label: "This browser" } });
      if (registered.data.sessionId) {
        window.sessionStorage.setItem(SESSION_KEY, registered.data.sessionId);
      }
      return registered.data;
    },
  });
  return <AdminQuery query={query}>{(view) => <Security view={view} />}</AdminQuery>;
}

function Security({ view }: { view: View }) {
  const t = useTranslations("account");
  const client = useQueryClient();
  const [secret, setSecret] = useState(view.secret);
  const [codes, setCodes] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fail = (reason: unknown) => setError(reason instanceof ApiError ? reason.message : "");
  const enroll = useMutation({
    mutationFn: () => apiRequest<{ secret: string }>("/account/mfa/enroll", { method: "POST", body: {} }),
    onSuccess: (result) => setSecret(result.data.secret),
    onError: fail,
  });
  const confirmMfa = useMutation({
    mutationFn: () => apiRequest<{ recoveryCodes: string[] }>("/account/mfa/confirm", { method: "POST", body: { code } }),
    onSuccess: (result) => {
      setCodes(result.data.recoveryCodes);
      setNotice(t("enabled"));
      void client.invalidateQueries({ queryKey: ["account", "security"] });
    },
    onError: fail,
  });
  const disable = useMutation({
    mutationFn: () => apiRequest("/account/mfa/disable", { method: "POST", body: { password } }),
    onSuccess: () => {
      setCodes([]);
      setNotice(t("disabled"));
      void client.invalidateQueries({ queryKey: ["account", "security"] });
    },
    onError: fail,
  });
  const others = useMutation({
    mutationFn: () => apiRequest("/account/sessions/others", { method: "POST", body: { sessionId: view.sessionId ?? "" } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["account", "security"] }),
  });
  const change = useMutation({
    mutationFn: () => apiRequest("/account/password", { method: "POST", body: { current, next, confirm } }),
    onSuccess: () => setNotice(t("passwordSaved")),
    onError: fail,
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      {error ? <p role="alert">{error}</p> : null}
      {notice ? <p>{notice}</p> : null}
      <section className="space-y-2" aria-label={t("mfa")}>
        <h2 className="font-medium">{t("mfa")}</h2>
        <Button type="button" onClick={() => enroll.mutate()}>{t("enroll")}</Button>
        {secret ? <p>{secret}</p> : null}
        <FormField id="mfa-code" label={t("code")}><Input id="mfa-code" value={code} onChange={(event) => setCode(event.target.value)} /></FormField>
        <Button type="button" onClick={() => confirmMfa.mutate()}>{t("confirmCode")}</Button>
        {codes.length > 0 ? <p>{`${t("recovery")} ${codes.join(", ")}`}</p> : null}
        <FormField id="mfa-password" label={t("current")}><Input id="mfa-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></FormField>
        <Button type="button" variant="outline" onClick={() => disable.mutate()}>{t("disable")}</Button>
      </section>
      <section className="space-y-2" aria-label={t("sessions")}>
        <h2 className="font-medium">{t("sessions")}</h2>
        <ul>
          {view.sessions.map((item) => <li key={item.id}>{`${item.label} · ${item.revoked ? t("signedOut") : t("active")}`}</li>)}
        </ul>
        <Button type="button" onClick={() => others.mutate()}>{t("signOutOthers")}</Button>
      </section>
      <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); change.mutate(); }}>
        <h2 className="font-medium">{t("password")}</h2>
        <FormField id="password-current" label={t("current")}><Input id="password-current" type="password" value={current} onChange={(event) => setCurrent(event.target.value)} /></FormField>
        <FormField id="password-next" label={t("next")}><Input id="password-next" type="password" value={next} onChange={(event) => setNext(event.target.value)} /></FormField>
        <FormField id="password-confirm" label={t("confirm")}><Input id="password-confirm" type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} /></FormField>
        <Button type="submit">{t("change")}</Button>
      </form>
    </div>
  );
}
