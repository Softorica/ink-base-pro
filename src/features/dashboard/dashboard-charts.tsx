"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import { ChartFrame, type ChartRow } from "@/components/shared/charts/chart-frame";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMinor } from "@/lib/money";
import type { DashboardView } from "@/schemas/dashboard";

function chartValue(key: string, value: string | number | null, closed: string, percent: (value: number) => string) {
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

export function DashboardCharts({ view }: { view: DashboardView }) {
  const t = useTranslations("dashboard");
  const formatCell = (key: string, value: string | number | null) =>
    chartValue(key, value, t("closed"), (amount) => t("percent", { value: amount }));
  const trend = view.trend.map((point) => ({
    label: point.label,
    utilization: point.utilization,
    revenueMinor: point.revenueMinor,
    cancellations: point.cancellations,
  }));
  return (
    <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
      <ChartCard title={t("utilizationByDay")}>
        <div className="min-h-72 flex-1">
          <ChartFrame
            fill
            label={t("utilizationByDay")}
            data={trend}
            xKey="label"
            series={[{ key: "utilization", label: t("utilization") }]}
            kind="bar"
            scale="percent"
            formatCell={formatCell}
            emptyLabel={t("chartEmpty")}
          />
        </div>
      </ChartCard>
      <ChartCard title={t("revenueByDay")}>
        <div className="flex min-h-32 flex-1 flex-col">
          <ChartFrame
            fill
            label={t("revenueByDay")}
            data={trend}
            xKey="label"
            series={[{ key: "revenueMinor", label: t("revenue") }]}
            kind="area"
            scale="currency"
            formatCell={formatCell}
            emptyLabel={t("chartEmpty")}
          />
        </div>
        <h4 className="text-sm font-semibold">{t("cancellationsByDay")}</h4>
        <div className="flex min-h-32 flex-1 flex-col">
          <ChartFrame
            fill
            label={t("cancellationsByDay")}
            data={trend}
            xKey="label"
            series={[{ key: "cancellations", label: t("cancellations") }]}
            kind="bar"
            scale="integer"
            formatCell={formatCell}
            emptyLabel={t("chartEmpty")}
          />
        </div>
      </ChartCard>
    </div>
  );
}

export function BranchComparison({ rows }: { rows: NonNullable<DashboardView["branchComparison"]> }) {
  const t = useTranslations("dashboard");
  const names = rows[0]?.branches.map((branch) => branch.name) ?? [];
  const data: ChartRow[] = rows.map((point) => {
    const row: ChartRow = { label: point.label };
    for (const branch of point.branches) {
      row[branch.name] = branch.bookings;
    }
    return row;
  });
  return (
    <ChartCard title={t("branchComparison")} hint={t("branchComparisonHint")}>
      <ChartFrame
        label={t("branchComparison")}
        data={data}
        xKey="label"
        series={names.map((name) => ({ key: name, label: name }))}
        kind="bar"
        scale="integer"
        formatCell={(_key, value) => String(value ?? 0)}
        emptyLabel={t("chartEmpty")}
      />
    </ChartCard>
  );
}

function ChartCard({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Card className="flex h-full min-w-0 flex-col gap-3 py-4">
      <CardHeader className="px-4">
        <h3 className="text-base font-semibold">{title}</h3>
        {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3 px-4">{children}</CardContent>
    </Card>
  );
}
