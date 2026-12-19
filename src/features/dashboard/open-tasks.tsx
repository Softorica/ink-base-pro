"use client";

import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { StatusBadge } from "@/components/shared/status-badge";
import type { DashboardBooking } from "@/schemas/dashboard";

export function OpenTasks({ tasks }: { tasks: DashboardBooking[] }) {
  const t = useTranslations("dashboard");
  return (
    <SectionCard id="dashboard-tasks" title={t("openTasks")}>
      {tasks.length === 0 ? (
        <EmptyState art="calendar" title={t("noTasks")} />
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
              <span className="min-w-0">
                <h3 className="truncate font-medium">{task.clientName}</h3>
                <span className="nums mt-1 inline-flex rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{task.time}</span>
                <span className="ml-1 inline-flex rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{task.serviceName}</span>
              </span>
              <StatusBadge status={task.status} label={t(`status.${task.status}`)} />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
