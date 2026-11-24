"use client";

import { Banknote, CalendarClock, CalendarX } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LucideIcon } from "lucide-react";

import { ChartFrame } from "@/components/shared/charts/chart-frame";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  const trend = view.trend.map((point) => ({
    label: point.label,
    utilization: point.utilization,
    revenueMinor: point.revenueMinor,
    cancellations: point.cancellations,
  }));
  const cards: { label: string; value: string; caption: string; icon: LucideIcon; trend: string; key: string }[] = [
    { label: t("utilization"), value: utilization, caption: t("utilizationCaption"), icon: CalendarClock, trend: t("utilizationTrend"), key: "utilization" },
    { label: t("revenue"), value: formatMinor(view.revenue.amountMinor, view.revenue.currency), caption: t("revenueCaption"), icon: Banknote, trend: t("revenueTrend"), key: "revenueMinor" },
    { label: t("cancellations"), value: String(view.cancellations), caption: t("cancellationsCaption"), icon: CalendarX, trend: t("cancellationsTrend"), key: "cancellations" },
  ];
  return (
    <section aria-labelledby="dashboard-metrics" className="space-y-3">
      <h2 id="dashboard-metrics" className="text-base font-semibold">
        {t("metrics")}
      </h2>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:[&>li:last-child]:col-span-2 lg:grid-cols-3 lg:[&>li:last-child]:col-span-1">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <li key={card.label}>
              <Card className="h-full gap-2 py-4">
                <CardContent className="space-y-3">
                  <div className="flex gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-sm font-medium text-muted-foreground">{card.label}</h3>
                      <p className="text-2xl font-semibold leading-none">{card.value}</p>
                      <p className="text-xs text-muted-foreground">{card.caption}</p>
                    </div>
                  </div>
                  <ChartFrame
                    compact
                    label={card.trend}
                    data={trend}
                    xKey="label"
                    series={[{ key: card.key, label: card.label }]}
                    kind={card.key === "revenueMinor" ? "area" : "bar"}
                    height={40}
                    formatCell={(key, value) => formatTrend(key, value, t("closed"), (amount) => t("percent", { value: amount }))}
                  />
                  {card.key === "utilization" && nextOpen ? (
                    <Button type="button" variant="link" className="h-auto px-0 text-xs" onClick={() => onOpenDay(nextOpen)}>
                      {t("nextOpenDay")}
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function formatTrend(key: string, value: string | number | null, closed: string, percent: (value: number) => string) {
  if (value == null) {
    return closed;
  }
  if (key === "utilization") {
    return percent(Number(value));
  }
  if (key === "revenueMinor") {
    return formatMinor(Number(value), "USD");
  }
  return String(value);
}
