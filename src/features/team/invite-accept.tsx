"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation, useQuery } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { useEnterWorkspace } from "@/features/auth/use-enter-workspace";
import { postLogin } from "@/features/auth/api";
import { ApiError, apiRequest } from "@/lib/api/client";

const MESSAGES: Record<string, "expired" | "revoked" | "used"> = {
  expired: "expired",
  revoked: "revoked",
  accepted: "used",
};

export function InviteAccept({ token }: { token: string }) {
  const t = useTranslations("team");
  const query = useQuery({
    queryKey: ["invite", token],
    queryFn: () => apiRequest<{ status: string; email: string; studio: string }>(`/invitations/${token}`).then((result) => result.data),
  });
  return (
    <AdminQuery query={query}>
      {(view) => {
        const key = MESSAGES[view.status];
        if (key) {
          return <p role="alert" className="mx-auto mt-10 max-w-md">{t(key)}</p>;
        }
        return <Join token={token} email={view.email} studio={view.studio} />;
      }}
    </AdminQuery>
  );
}

function Join({ token, email, studio }: { token: string; email: string; studio: string }) {
  const t = useTranslations("team");
  const enter = useEnterWorkspace();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: () => apiRequest<{ status: string; email: string }>(`/invitations/${token}`, { method: "POST", body: { name, password, confirmPassword } }),
    onSuccess: async (result) => {
      if (result.data.status === "sign-in") {
        setError(t("signIn"));
        return;
      }
      const login = await postLogin({ email: result.data.email, password, rememberDevice: false });
      enter(login, "/dashboard");
    },
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  return (
    <form className="mx-auto mt-10 max-w-md space-y-3" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
      <h1 className="text-xl font-semibold">{t("join", { studio })}</h1>
      <p className="text-sm">{email}</p>
      <FormField id="join-name" label={t("name")}><Input id="join-name" value={name} onChange={(event) => setName(event.target.value)} /></FormField>
      <FormField id="join-password" label={t("password")}><Input id="join-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></FormField>
      <FormField id="join-confirm" label={t("confirm")}><Input id="join-confirm" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></FormField>
      {error ? <p role="alert">{error}</p> : null}
      <Button type="submit">{t("accept")}</Button>
      <Link className="block text-sm underline" href={`/login?next=${encodeURIComponent(`/invite/${token}`)}`}>{t("signIn")}</Link>
    </form>
  );
}
