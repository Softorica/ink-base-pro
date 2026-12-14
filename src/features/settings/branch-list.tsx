"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";
import { hoursSchema } from "@/schemas/branch";
import { useSessionStore } from "@/stores/session-store";

const schema = z.object({
  limit: z.number(),
  used: z.number(),
  branches: z.array(z.object({
    id: z.string(),
    name: z.string(),
    status: z.string(),
    timezone: z.string(),
    hours: hoursSchema,
    closures: z.array(z.object({ id: z.string(), from: z.string(), to: z.string(), reason: z.string() })),
  })),
});

export function BranchList() {
  const t = useTranslations("settings");
  const client = useQueryClient();
  const userId = useSessionStore((state) => state.userId);
  const organizationId = useSessionStore((state) => state.organizationId);
  const role = useSessionStore((state) => state.role);
  const branchId = useSessionStore((state) => state.branchId);
  const selectWorkspace = useSessionStore((state) => state.selectWorkspace);
  const query = useQuery({
    queryKey: ["settings", "branches"],
    queryFn: () => apiRequest("/settings/branches").then((result) => schema.parse(result.data)),
  });
  const disable = useMutation({
    mutationFn: (id: string) => apiRequest<{ nextBranchId: string }>(`/settings/branches/${id}`, { method: "POST", body: { intent: "disable" } }),
    onSuccess: (result, id) => {
      if (branchId === id && result.data.nextBranchId) {
        selectWorkspace({ userId, organizationId, branchId: result.data.nextBranchId, role });
      }
      void client.invalidateQueries({ queryKey: ["settings", "branches"] });
      void client.invalidateQueries({ queryKey: ["memberships"] });
    },
  });
  return (
    <AdminQuery query={query}>
      {(view) => (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-semibold">{t("branches")}</h1>
            <Link className="text-sm underline" href="/settings/branches/new">{t("add")}</Link>
          </div>
          <ul className="space-y-3">
            {view.branches.map((item) => (
              <li key={item.id} className="space-y-2 rounded-md border border-border p-3">
                <h2 className="font-medium">{item.name}</h2>
                <p className="text-sm">{`${item.status === "disabled" ? t("disabled") : t("active")} · ${item.timezone} · ${item.hours.mon.open}–${item.hours.mon.close}`}</p>
                {item.closures.map((closure) => <p key={closure.id} className="text-sm">{`${closure.from} – ${closure.to} · ${closure.reason}`}</p>)}
                <div className="flex gap-2">
                  <Link className="text-sm underline" href={`/settings/branches/${item.id}`}>{t("open")}</Link>
                  {item.status === "active" ? <Button type="button" variant="outline" onClick={() => disable.mutate(item.id)}>{t("disable")}</Button> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AdminQuery>
  );
}
