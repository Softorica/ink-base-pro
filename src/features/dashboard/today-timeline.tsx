"use client";

import { useTranslations } from "next-intl";

import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardSection } from "@/features/dashboard/dashboard-section";
import type { DashboardBooking } from "@/schemas/dashboard";

export function TodayTimeline({ items }: { items: DashboardBooking[] }) {
  const t = useTranslations("dashboard");
  return (
    <DashboardSection id="dashboard-timeline" title={t("today")}>
      {items.length === 0 ? (
        <Card className="gap-3 py-4">
          <CardContent>
            <p className="text-sm text-muted-foreground">{t("noAppointments")}</p>
          </CardContent>
        </Card>
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-md border border-border bg-card" aria-label={t("today")}>
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="w-20 shrink-0 font-medium">{item.time}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{item.clientName}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {item.serviceName} · {item.artistName}
                </span>
              </span>
              <StatusBadge status={item.status} label={t(`status.${item.status}`)} />
            </li>
          ))}
        </ol>
      )}
    </DashboardSection>
  );
}
