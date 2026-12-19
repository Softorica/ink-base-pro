"use client";

import { Ban, Gauge, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";

import { StudioArt } from "@/components/illustrations/studio-art";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { formatMinor } from "@/lib/money";
import type { DashboardView } from "@/schemas/dashboard";

export function MetricCards({
  view,
  today,
  onOpenDay,
}: {
  view: DashboardView;
  today: string;
  onOpenDay: (date: string) => void;
}) {
  const t = useTranslations("dashboard");
  const closedToday = view.closed && view.date === today;
  const utilization = view.closed
    ? closedToday
      ? t("closedToday")
      : t("closed")
    : t("percent", { value: view.utilization ?? 0 });
  const nextOpen = view.nextOpenDate;
  const previous = view.trend.at(-2);
  const cards = [
    { label: t("utilization"), value: utilization, caption: t("utilizationCaption"), icon: <Gauge className="size-4" />, series: view.trend.map((point) => point.utilization), delta: pointDelta(view.utilization, previous?.utilization ?? null, (value) => t("percent", { value })) },
    { label: t("revenue"), value: formatMinor(view.revenue.amountMinor, view.revenue.currency), caption: t("revenueCaption"), icon: <Wallet className="size-4" />, series: view.trend.map((point) => point.revenueMinor), delta: pointDelta(view.revenue.amountMinor, previous?.revenueMinor ?? null, (value) => formatMinor(value, view.revenue.currency)) },
    { label: t("cancellations"), value: String(view.cancellations), caption: t("cancellationsCaption"), icon: <Ban className="size-4" />, series: view.trend.map((point) => point.cancellations), delta: pointDelta(view.cancellations, previous?.cancellations ?? null, (value) => String(value)) },
  ];
  return (
    <SectionCard id="dashboard-metrics" title={t("metrics")}>
      {view.closed ? <StudioArt name="calendar" /> : null}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <li key={card.label} className="min-w-0">
            <StatCard heading icon={card.icon} label={card.label} value={card.value} caption={card.caption} sparkline={<Spark values={card.series} />} />
            {card.delta ? <p className="mt-2 inline-flex rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">{card.delta.label}</p> : null}
            {card.label === t("utilization") && nextOpen ? (
              <Button type="button" variant="link" className="h-auto px-0 text-xs" onClick={() => onOpenDay(nextOpen)}>
                {t("nextOpenDay")}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function Spark({ values }: { values: (number | null)[] }) {
  const points = values.filter((value): value is number => value != null);
  if (points.length < 2) {
    return null;
  }
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const path = points.map((value, index) => {
    const x = (index / (points.length - 1)) * 120;
    const y = 24 - ((value - min) / span) * 20;
    return `${index === 0 ? "M" : "L"}${x} ${y}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 120 28" className="h-7 w-full text-teal-600 dark:text-teal-200" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function pointDelta(current: number | null, previous: number | null, format: (value: number) => string) {
  if (current == null || previous == null) {
    return null;
  }
  const diff = current - previous;
  const label = `${diff > 0 ? "+" : ""}${format(diff)}`;
  return { label, up: diff >= 0 };
}
