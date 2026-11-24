"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { DashboardActions } from "@/features/dashboard/dashboard-actions";
import { BranchComparison, DashboardCharts } from "@/features/dashboard/dashboard-charts";
import { DashboardFilters } from "@/features/dashboard/dashboard-filters";
import { MetricCards } from "@/features/dashboard/metric-cards";
import { OpenTasks } from "@/features/dashboard/open-tasks";
import { SetupChecklist } from "@/features/dashboard/setup-checklist";
import { TodayTimeline } from "@/features/dashboard/today-timeline";
import { useDashboard } from "@/features/dashboard/use-dashboard";
import { ApiError } from "@/lib/api/client";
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
  const [date, setDate] = useState(todayValue);
  const query = useDashboard(date);
  const denied = query.error instanceof ApiError && query.error.code === "FORBIDDEN";
  const dateError = date ? null : forms("required");

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-medium">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <DashboardActions role={role} />
      </header>
      {query.data ? (
        <DashboardFilters date={date} dateError={dateError} branches={query.data.data.branches} onDate={setDate} />
      ) : null}
      {query.isPending ? <LoadingState /> : null}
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
      <MetricCards view={view} today={today} onOpenDay={onOpenDay} />
      <DashboardCharts view={view} />
      {view.branchComparison ? <BranchComparison rows={view.branchComparison} /> : null}
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(14rem,0.8fr)]">
        <TodayTimeline items={view.timeline} />
        <OpenTasks tasks={view.tasks} />
      </div>
      {view.checklist ? <SetupChecklist items={view.checklist} /> : null}
    </div>
  );
}
