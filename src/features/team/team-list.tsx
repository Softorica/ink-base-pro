"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { AdminQuery } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

const viewSchema = {
  parse(data: unknown) {
    return data as {
      members: { id: string; userId: string; name: string; email: string; role: string; branchName: string; status: string }[];
      invitations: { id: string; email: string; role: string; status: string; branchName: string }[];
      branches: { id: string; name: string }[];
    };
  },
};

const ROLES = ["owner", "manager", "receptionist", "artist", "finance"] as const;

export function TeamList() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["team"], queryFn: () => apiRequest("/team").then((result) => viewSchema.parse(result.data)) });
  if (!can(role, "studio.identity", organizationId)) {
    return <PermissionDenied />;
  }
  return <AdminQuery query={query}>{(view) => <List view={view} />}</AdminQuery>;
}

function List({ view }: { view: ReturnType<typeof viewSchema.parse> }) {
  const t = useTranslations("team");
  const client = useQueryClient();
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: (body: { id: string; role: string; branchId: string }) => apiRequest(`/team/members/${body.id}`, { method: "POST", body }),
    onSuccess: () => {
      setError("");
      void client.invalidateQueries({ queryKey: ["team"] });
    },
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  return (
    <div className="mx-auto max-w-4xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <div className="flex gap-3 text-sm">
          <Link className="underline" href="/settings/team/invite">{t("invite")}</Link>
          <Link className="underline" href="/settings/team/roles">{t("roles")}</Link>
        </div>
      </div>
      {error ? <p role="alert">{error}</p> : null}
      <div className="overflow-x-auto">
      <ul className="space-y-2">
        {view.members.map((member) => (
          <MemberRow key={member.id} member={member} branches={view.branches} onSave={(role, branchId) => save.mutate({ id: member.id, role, branchId })} />
        ))}
      </ul>
      </div>
      <h2 className="font-medium">{t("invitations")}</h2>
      <ul className="space-y-2">
        {view.invitations.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-2 text-sm">
            <span>{`${item.email} · ${item.role} · ${item.branchName} · ${item.status}`}</span>
            {item.status === "pending" ? <InviteActions id={item.id} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MemberRow({
  member,
  branches,
  onSave,
}: {
  member: { id: string; userId: string; name: string; role: string; branchName: string; status: string };
  branches: { id: string; name: string }[];
  onSave: (role: string, branchId: string) => void;
}) {
  const t = useTranslations("team");
  const [role, setRole] = useState(member.role);
  const [branchId, setBranchId] = useState("");
  return (
    <li className="grid grid-cols-[minmax(0,1.2fr)_auto_auto_auto_auto_auto] items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm">
      <Link className="underline" href={`/settings/team/${member.userId}`}>{member.name}</Link>
      <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{member.status}</span>
      <span>{member.branchName}</span>
      <label className="sr-only" htmlFor={`role-${member.id}`}>{`${t("role")} ${member.name}`}</label>
      <select id={`role-${member.id}`} className="h-8 rounded-md border border-input bg-transparent px-2" value={role} onChange={(event) => setRole(event.target.value)}>
        {ROLES.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <select aria-label={`${t("branch")} ${member.name}`} className="h-8 rounded-md border border-input bg-transparent px-2" value={branchId} onChange={(event) => setBranchId(event.target.value)}>
        <option value="">{t("allBranches")}</option>
        {branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <Button type="button" onClick={() => onSave(role, branchId)}>{t("save")}</Button>
    </li>
  );
}

function InviteActions({ id }: { id: string }) {
  const t = useTranslations("team");
  const client = useQueryClient();
  const act = useMutation({
    mutationFn: (intent: "resend" | "revoke") => apiRequest(`/team/invitations/${id}/${intent}`, { method: "POST", body: {} }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["team"] }),
  });
  return (
    <>
      <Button type="button" variant="outline" onClick={() => act.mutate("resend")}>{t("resend")}</Button>
      <Button type="button" variant="outline" onClick={() => act.mutate("revoke")}>{t("revoke")}</Button>
    </>
  );
}
