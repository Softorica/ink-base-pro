"use client";

import { useTranslations } from "next-intl";

import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DashboardSection } from "@/features/dashboard/dashboard-section";
import type { DashboardBooking } from "@/schemas/dashboard";

export function OpenTasks({ tasks }: { tasks: DashboardBooking[] }) {
  const t = useTranslations("dashboard");
  return (
    <DashboardSection id="dashboard-tasks" title={t("openTasks")}>
      {tasks.length === 0 ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">{t("noTasks")}</p>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li key={task.id}>
              <Card>
                <CardHeader>
                  <h3 className="font-medium">{task.clientName}</h3>
                </CardHeader>
                <CardContent>
                  <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <span>
                      {task.time} · {task.serviceName}
                    </span>
                    <StatusBadge status={task.status} label={t(`status.${task.status}`)} />
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </DashboardSection>
  );
}
