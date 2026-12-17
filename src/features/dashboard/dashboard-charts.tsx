"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import { ChartFrame, type ChartRow } from "@/components/shared/charts/chart-frame";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatChartValue } from "@/lib/chart-format";
import type { DashboardView } from "@/schemas/dashboard";

export function DashboardCharts({ view, footer, aside }: { view: DashboardView; footer?: ReactNode; aside?: ReactNode }) {
  const t = useTranslations("dashboard");
  const formatCell = (key: string, value: string | number | null) =>
    formatChartValue(key, value, t("closed"), (amount) => t("percent", { value: amount }));
  const trend = view.trend.map((point) => ({
    label: point.label,
    utilization: point.utilization,
    revenueMinor: point.revenueMinor,
    cancellations: point.cancellations,
  }));
  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b px-5 py-4">
          <h3 className="text-base font-semibold">{t("utilizationByDay")}</h3>
        </CardHeader>
        <CardContent className="h-80 px-2 pt-4">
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
        </CardContent>
        {footer ? <div className="border-t">{footer}</div> : null}
      </Card>
      {aside}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ChartCard title={t("revenueByDay")}>
          <div className="h-56">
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
        </ChartCard>
        <ChartCard title={t("cancellationsByDay")}>
          <div className="h-56">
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
    <Card className="flex h-full min-w-0 flex-col gap-3 overflow-hidden py-4">
      <CardHeader className="px-4">
        <h3 className="text-base font-semibold">{title}</h3>
        {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-4">{children}</CardContent>
    </Card>
  );
}
