"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const ChartCanvas = dynamic(
  () => import("@/components/shared/charts/chart-canvas").then((mod) => mod.ChartCanvas),
  { ssr: false, loading: () => <Skeleton className="h-full w-full" /> },
);

export type ChartSeries = { key: string; label: string };
export type ChartRow = Record<string, string | number | null>;
export type ChartScale = "number" | "integer" | "percent" | "currency";

type ChartFrameProps = {
  label: string;
  data: ChartRow[];
  xKey: string;
  series: ChartSeries[];
  kind: "bar" | "area" | "line";
  scale?: ChartScale;
  height?: number;
  fill?: boolean;
  compact?: boolean;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  emptyLabel?: string;
  formatCell?: (key: string, value: string | number | null) => string;
};

export function ChartFrame({
  label,
  data,
  xKey,
  series,
  kind,
  scale = "number",
  height = 220,
  fill = false,
  compact = false,
  loading = false,
  error = false,
  onRetry,
  emptyLabel,
  formatCell,
}: ChartFrameProps) {
  const t = useTranslations("states");
  const empty = data.length === 0 || series.length === 0;
  const showValue = (key: string, value: string | number | null) => formatCell?.(key, value) ?? String(value ?? "—");

  return (
    <div className={fill ? "h-full" : "space-y-2"}>
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th>{xKey}</th>
            {series.map((item) => (
              <th key={item.key}>{item.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={String(row[xKey])}>
              <th scope="row">{row[xKey]}</th>
              {series.map((item) => (
                <td key={item.key}>{showValue(item.key, row[item.key] ?? null)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {loading ? <Skeleton className="w-full" style={{ height }} /> : null}
      {error ? (
        <div className="flex items-center justify-between gap-3" role="alert">
          <p className="text-sm text-muted-foreground">{t("errorTitle")}</p>
          {onRetry ? (
            <Button type="button" variant="outline" onClick={onRetry}>
              {t("retry")}
            </Button>
          ) : null}
        </div>
      ) : null}
      {!loading && !error && empty ? (
        <p className="text-sm text-muted-foreground" style={{ minHeight: height }}>
          {emptyLabel ?? t("emptyTitle")}
        </p>
      ) : null}
      {!loading && !error && !empty ? (
        <div className={fill ? "h-full" : undefined} style={fill ? undefined : { height }}>
          <ChartCanvas
            compact={compact}
            data={data}
            formatCell={showValue}
            kind={kind}
            label={label}
            scale={scale}
            series={series}
            xKey={xKey}
          />
        </div>
      ) : null}
    </div>
  );
}
