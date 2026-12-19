"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { useTranslations } from "next-intl";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMinor } from "@/lib/money";
import type { DashboardView } from "@/schemas/dashboard";

const BANDS = [
  { radius: 78, color: "var(--chart-1)" },
  { radius: 62, color: "var(--chart-3)" },
  { radius: 46, color: "var(--chart-2)" },
];

function rings(used: number, open: number) {
  return BANDS.map((band) => ({
    ...band,
    data: [{ value: used }, { value: open || 0.001 }],
  }));
}

export function TodayMix({ view }: { view: DashboardView }) {
  const t = useTranslations("dashboard");
  const used = view.closed || view.utilization == null ? 0 : Math.min(100, Math.max(0, view.utilization));
  const open = Math.max(0, 100 - used);
  const center = view.closed ? t("closed") : t("percent", { value: view.utilization ?? 0 });
  return (
    <Card className="gap-3 py-4">
      <CardHeader className="px-4">
        <h3 className="text-base font-semibold">{t("utilization")}</h3>
        <p className="text-sm text-muted-foreground">{t("utilizationCaption")}</p>
      </CardHeader>
      <CardContent className="space-y-4 px-4">
        <div className="relative mx-auto h-52 w-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              {rings(used, open).map((ring) => (
                <Pie key={ring.radius} data={ring.data} dataKey="value" innerRadius={ring.radius} outerRadius={ring.radius + 10} startAngle={210} endAngle={-30} cornerRadius={8} stroke="none">
                  <Cell fill={ring.color} />
                  <Cell fill="var(--muted)" />
                </Pie>
              ))}
            </PieChart>
          </ResponsiveContainer>
          <p className="absolute inset-0 flex items-center justify-center text-3xl font-semibold">{center}</p>
        </div>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: "var(--chart-1)" }} />{t("utilization")}</span>
            <span className="font-medium">{center}</span>
          </li>
          <li className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: "var(--chart-3)" }} />{t("revenue")}</span>
            <span className="font-medium">{formatMinor(view.revenue.amountMinor, view.revenue.currency)}</span>
          </li>
          <li className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: "var(--chart-2)" }} />{t("cancellations")}</span>
            <span className="font-medium">{view.cancellations}</span>
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}
