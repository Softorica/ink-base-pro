"use client";

import { useTranslations } from "next-intl";

import { StatusBadge } from "@/components/shared/status-badge";
import { DashboardSection } from "@/features/dashboard/dashboard-section";
import type { DashboardBooking } from "@/schemas/dashboard";

export function OpenTasks({ tasks }: { tasks: DashboardBooking[] }) {
  const t = useTranslations("dashboard");
  return (
    <DashboardSection id="dashboard-tasks" title={t("openTasks")}>
      {tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("noTasks")}</p>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center justify-between gap-3">
              <span className="min-w-0">
                <h3 className="truncate font-medium">{task.clientName}</h3>
                <span className="mt-1 flex flex-wrap gap-1">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{task.time}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{task.serviceName}</span>
                </span>
              </span>
              <StatusBadge status={task.status} label={t(`status.${task.status}`)} />
            </li>
          ))}
        </ul>
      )}
    </DashboardSection>
  );
}
