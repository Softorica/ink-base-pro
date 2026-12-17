"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type View = { limit: number; used: number; branches: { id: string; name: string }[] };

export function InviteForm() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["team"], queryFn: () => apiRequest<View>("/team").then((result) => result.data) });
  if (!can(role, "studio.identity", organizationId)) {
    return <PermissionDenied />;
  }
  return <AdminQuery query={query}>{(view) => <Form view={view} />}</AdminQuery>;
}

function Form({ view }: { view: View }) {
  const t = useTranslations("team");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("artist");
  const [branchId, setBranchId] = useState(view.branches[0]?.id ?? "");
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: () => apiRequest("/team/invitations", { method: "POST", body: { email, role, branchId } }),
    onSuccess: () => setError(""),
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  if (view.used >= view.limit) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
        <h1 className="text-xl font-semibold">{t("invite")}</h1>
        <p role="alert">{t("quota")}</p>
        <Link className="underline" href="/subscription">{t("upgrade")}</Link>
      </div>
    );
  }
  return (
    <form className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
      <Link className="text-sm underline" href="/settings/team">{t("title")}</Link>
      <h1 className="text-xl font-semibold">{t("invite")}</h1>
      <FormField id="invite-email" label={t("email")}><Input id="invite-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></FormField>
      <FormField id="invite-role" label={t("role")}>
        <select id="invite-role" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={role} onChange={(event) => setRole(event.target.value)}>
          {["manager", "receptionist", "artist", "finance"].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </FormField>
      <FormField id="invite-branch" label={t("branch")}>
        <select id="invite-branch" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={branchId} onChange={(event) => setBranchId(event.target.value)}>
          {view.branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </FormField>
      {error ? <p role="alert">{error}</p> : null}
      {save.isSuccess ? <p>{t("sent")}</p> : null}
      <Button type="submit">{t("send")}</Button>
    </form>
  );
}
