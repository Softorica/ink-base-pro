"use client";

import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { ApiError } from "@/lib/api/client";

import { useAftercarePlans } from "./use-aftercare";

export function PlansPanel() {
  const t = useTranslations("consent");
  const query = useAftercarePlans();
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  if (query.data.plans.length === 0) {
    return <EmptyState title={t("plans")} description={t("emptyBody")} />;
  }
  return (
    <ul className="space-y-4">
      {query.data.plans.map((plan) => (
        <li key={plan.id} className="space-y-1 rounded-md border border-border p-3">
          <h2 className="text-sm font-semibold">{plan.name}</h2>
          <p className="text-sm">{plan.guidance}</p>
          <p className="text-sm text-muted-foreground">{`${t("offsets")} ${plan.followUps.join(", ")}`}</p>
          <p className="text-sm text-muted-foreground">{`${t("photoCheck")} · ${plan.photoCheckIns ? t("optIn") : t("optOut")}`}</p>
          <p className="text-sm text-muted-foreground">{plan.serviceId || plan.style}</p>
        </li>
      ))}
    </ul>
  );
}
