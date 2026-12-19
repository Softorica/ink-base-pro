"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { DashboardActions } from "@/features/dashboard/dashboard-actions";
import { TodayMix } from "@/features/dashboard/today-mix";
import { BranchComparison, DashboardCharts } from "@/features/dashboard/dashboard-charts";
import { DashboardFilters } from "@/features/dashboard/dashboard-filters";
import { MetricCards } from "@/features/dashboard/metric-cards";
import { OpenTasks } from "@/features/dashboard/open-tasks";
import { SetupChecklist } from "@/features/dashboard/setup-checklist";
import { SoloHome } from "@/features/dashboard/solo-home";
import { TodayTimeline } from "@/features/dashboard/today-timeline";
import { useDashboard } from "@/features/dashboard/use-dashboard";
import { ApiError } from "@/lib/api/client";
import { userById } from "@/lib/session";
import type { DashboardView } from "@/schemas/dashboard";
import { useSessionStore } from "@/stores/session-store";

function todayValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function DashboardScreen() {
  const t = useTranslations("dashboard");
  const forms = useTranslations("forms.errors");
  const role = useSessionStore((state) => state.role);
  const userId = useSessionStore((state) => state.userId);
  const name = displayName(userById(userId)?.email ?? "");
  const [date, setDate] = useState(todayValue);
  const query = useDashboard(date);
  const denied = query.error instanceof ApiError && query.error.code === "FORBIDDEN";
  const dateError = date ? null : forms("required");

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("title")}
        description={name ? t("welcome", { name }) : t("summary")}
        actions={
          <div className="flex flex-wrap items-end gap-3">
            {query.data ? <DashboardFilters date={date} dateError={dateError} branches={query.data.data.branches} onDate={setDate} /> : null}
            <DashboardActions role={role} />
          </div>
        }
      />
      {query.isPending ? <DashboardSkeleton /> : null}
      {denied ? <PermissionDenied /> : null}
      {query.isError && !denied ? <ErrorState onRetry={() => void query.refetch()} /> : null}
      {query.data && !dateError ? (
        <DashboardBody view={query.data.data} today={todayValue()} onOpenDay={setDate} />
      ) : null}
    </div>
  );
}

function DashboardBody({
  view,
  today,
  onOpenDay,
}: {
  view: DashboardView;
  today: string;
  onOpenDay: (date: string) => void;
}) {
  return (
    <div className="space-y-4">
      {view.lightweight ? <SoloHome /> : null}
      <DashboardCharts
        view={view}
        aside={<TodayMix view={view} />}
        footer={<MetricCards view={view} today={today} onOpenDay={onOpenDay} />}
      />
      {view.branchComparison ? <BranchComparison rows={view.branchComparison} /> : null}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <TodayTimeline items={view.timeline} />
        <OpenTasks tasks={view.tasks} />
      </div>
      {view.checklist ? <SetupChecklist items={view.checklist} /> : null}
    </div>
  );
}

function DashboardSkeleton() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" aria-label={t("loading")} className="space-y-4">
      <span className="sr-only">{t("loading")}</span>
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-64" />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}

function displayName(email: string) {
  const word = (email.split("@")[0] ?? email).split(".")[0] ?? email;
  return word ? word.charAt(0).toUpperCase() + word.slice(1) : "";
}
