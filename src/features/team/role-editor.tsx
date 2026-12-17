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

type RoleView = { role: string; catalog: string[]; permissions: string[]; locked: string[] };

function label(permission: string) {
  const tail = permission.split(".").at(-1) ?? permission;
  return tail.charAt(0).toUpperCase() + tail.slice(1);
}

export function RoleEditor() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({
    queryKey: ["team", "roles"],
    queryFn: () => apiRequest<{ roles: RoleView[] }>("/team/roles").then((result) => result.data),
  });
  if (!can(role, "studio.identity", organizationId)) {
    return <PermissionDenied />;
  }
  return <AdminQuery query={query}>{(view) => <Editor roles={view.roles} />}</AdminQuery>;
}

function Editor({ roles }: { roles: RoleView[] }) {
  const t = useTranslations("team");
  const client = useQueryClient();
  const [draft, setDraft] = useState(roles);
  const save = useMutation({
    mutationFn: (item: RoleView) => apiRequest("/team/roles", { method: "POST", body: { role: item.role, permissions: item.permissions } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["team", "roles"] }),
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{t("roles")}</h1>
      {draft.map((item) => (
        <section key={item.role} aria-label={label(item.role)} className="space-y-2 rounded-md border border-border p-3">
          <h2 className="font-medium">{label(item.role)}</h2>
          <div className="grid gap-1 sm:grid-cols-2">
            {item.catalog.map((permission) => {
              const locked = item.locked.includes(permission);
              const checked = item.permissions.includes(permission) || locked;
              return (
                <label key={permission} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={locked}
                    onChange={() => setDraft(draft.map((row) => row.role === item.role ? { ...row, permissions: checked ? row.permissions.filter((value) => value !== permission) : [...row.permissions, permission] } : row))}
                  />
                  {label(permission)}
                </label>
              );
            })}
          </div>
          <Button type="button" onClick={() => save.mutate(item)}>{`${t("save")} ${label(item.role)}`}</Button>
        </section>
      ))}
      {save.isSuccess ? <p>{t("saved")}</p> : null}
    </div>
  );
}
