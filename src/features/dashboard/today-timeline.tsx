"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { StatusBadge } from "@/components/shared/status-badge";
import { DashboardSection } from "@/features/dashboard/dashboard-section";
import type { DashboardBooking } from "@/schemas/dashboard";

export function TodayTimeline({ items }: { items: DashboardBooking[] }) {
  const t = useTranslations("dashboard");
  return (
    <DashboardSection id="dashboard-timeline" title={t("today")}>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("noAppointments")}</p>
      ) : (
        <ol className="divide-y divide-border" aria-label={t("today")}>
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-1 py-3 text-sm">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                {item.clientName.slice(0, 1)}
              </span>
              <span className="w-20 shrink-0 rounded-md bg-muted px-2 py-1 text-center text-xs font-medium">{item.time}</span>
              <span className="min-w-0 flex-1">
                <Link href={`/clients/${item.clientId}`} className="block truncate font-medium underline-offset-2 hover:underline">
                  {item.clientName}
                </Link>
                <span className="mt-1 flex flex-wrap gap-1">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{item.serviceName}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{item.artistName}</span>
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
