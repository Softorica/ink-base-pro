"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { InitialAvatar } from "@/components/shared/initial-avatar";
import { SectionCard } from "@/components/shared/section-card";
import { StatusBadge } from "@/components/shared/status-badge";
import type { DashboardBooking } from "@/schemas/dashboard";

export function TodayTimeline({ items }: { items: DashboardBooking[] }) {
  const t = useTranslations("dashboard");
  return (
    <SectionCard id="dashboard-timeline" title={t("today")}>
      {items.length === 0 ? (
        <EmptyState art="calendar" title={t("noAppointments")} />
      ) : (
        <ol className="divide-y divide-border" aria-label={t("today")}>
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3 text-sm">
              <InitialAvatar name={item.clientName} />
              <span className="nums w-16 shrink-0 rounded-full bg-muted px-2 py-1 text-center text-xs font-medium">{item.time}</span>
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
    </SectionCard>
  );
}
