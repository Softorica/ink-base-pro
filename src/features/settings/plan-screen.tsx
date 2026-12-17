"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";

import { PermissionDenied } from "@/components/shared/permission-denied";
import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type View = { planName: string; billingEmail: string; seatsUsed: number; seatQuota: number; branchesUsed: number; branchQuota: number; status: string };

export function PlanScreen() {
  const t = useTranslations("settings");
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({ queryKey: ["subscription", organizationId], queryFn: () => apiRequest<View>("/subscription").then((result) => result.data) });
  if (!can(role, "studio.subscription", organizationId)) return <PermissionDenied />;
  return (
    <AdminQuery query={query}>
      {(view) => (
        <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
          <h1 className="text-xl font-semibold">{t("plan")}</h1>
          <p>{`${view.planName} · ${view.status}`}</p>
          <p>{`${t("seats")} ${view.seatsUsed} / ${view.seatQuota}`}</p>
          <p>{`${t("branchesUsed")} ${view.branchesUsed} / ${view.branchQuota}`}</p>
          <p>{`${t("billing")} ${view.billingEmail}`}</p>
          <Link className="underline" href="/subscription">{t("upgrade")}</Link>
        </div>
      )}
    </AdminQuery>
  );
}
