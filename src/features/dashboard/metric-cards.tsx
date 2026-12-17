"use client";

import { useTranslations } from "next-intl";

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
    { label: t("utilization"), value: utilization, caption: t("utilizationCaption"), delta: pointDelta(view.utilization, previous?.utilization ?? null, (value) => t("percent", { value })) },
    { label: t("revenue"), value: formatMinor(view.revenue.amountMinor, view.revenue.currency), caption: t("revenueCaption"), delta: pointDelta(view.revenue.amountMinor, previous?.revenueMinor ?? null, (value) => formatMinor(value, view.revenue.currency)) },
    { label: t("cancellations"), value: String(view.cancellations), caption: t("cancellationsCaption"), delta: pointDelta(view.cancellations, previous?.cancellations ?? null, (value) => String(value)) },
  ];
  return (
    <section aria-labelledby="dashboard-metrics" className="px-5 py-4">
      <h2 id="dashboard-metrics" className="mb-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {t("metrics")}
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <li key={card.label} className="min-w-0 space-y-1">
            <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{card.label}</h3>
            <p className="text-3xl font-semibold tracking-tight">{card.value}</p>
            {card.delta ? (
              <p className={card.delta.up ? "inline-flex rounded-full bg-chart-2/15 px-2 py-0.5 text-xs font-medium text-chart-2" : "inline-flex rounded-full bg-chart-5/15 px-2 py-0.5 text-xs font-medium text-chart-5"}>
                {card.delta.label}
              </p>
            ) : null}
            <p className="text-xs text-muted-foreground">{card.caption}</p>
            {card.label === t("utilization") && nextOpen ? (
              <Button type="button" variant="link" className="h-auto px-0 text-xs" onClick={() => onOpenDay(nextOpen)}>
                {t("nextOpenDay")}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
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

