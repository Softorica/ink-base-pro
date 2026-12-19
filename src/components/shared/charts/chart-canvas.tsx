"use client";

"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ChartRow, ChartScale, ChartSeries } from "@/components/shared/charts/chart-frame";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const SHADE = ["#0c6e78", "#18ddef", "#b7f4ee", "#00d67f", "#7d8b99"];
type ChartKind = "bar" | "area" | "line";

export function ChartCanvas({
  label,
  data,
  xKey,
  series,
  kind,
  compact,
  formatCell,
  scale,
}: {
  label: string;
  data: ChartRow[];
  xKey: string;
  series: ChartSeries[];
  kind: ChartKind;
  compact: boolean;
  scale: ChartScale;
  formatCell: (key: string, value: string | number | null) => string;
}) {
  const plotted = data.map((row) => {
    const next: ChartRow = { ...row };
    for (const item of series) {
      const value = row[item.key];
      if (value == null && scale === "percent") {
        next[`${item.key}__closed`] = 1;
        next[item.key] = 0;
      } else {
        next[item.key] = typeof value === "number" ? value : 0;
      }
    }
    return next;
  });
  const shadeId = useId().replace(/:/g, "");
  const peak = Math.max(0, ...plotted.flatMap((row) => series.map((item) => Number(row[item.key]) || 0)));
  const axis = axisFor(scale, peak);
  const tick = { fill: "var(--card-foreground)", fontSize: 12 };
  const axes = compact ? null : (
    <>
      <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.45} />
      <XAxis dataKey={xKey} tick={tick} axisLine={false} tickLine={false} />
      <YAxis
        tick={tick}
        axisLine={false}
        tickLine={false}
        width={axis.width}
        allowDecimals={axis.allowDecimals}
        domain={axis.domain}
        tickFormatter={axis.tickFormatter}
      />
      <Tooltip content={<ChartTip formatCell={formatCell} />} />
      <Legend
        iconType="circle"
        formatter={(value) => <span className="text-card-foreground">{value}</span>}
        wrapperStyle={{ fontSize: 12, color: "var(--card-foreground)" }}
      />
    </>
  );
  const margin = compact ? { top: 4, right: 0, left: 0, bottom: 0 } : { top: 8, right: 8, left: 0, bottom: 0 };
  const marks = series.map((item, index) => ({ ...item, color: COLORS[index % COLORS.length] ?? COLORS[0] }));
  const chart =
    kind === "area" ? (
      <AreaChart data={plotted} margin={margin}>
        <defs>
          <linearGradient id={`${shadeId}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#18ddef" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#18ddef" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {axes}
        {marks.map((item) => (
          <Area key={item.key} type="linear" dataKey={item.key} name={item.label} stroke="#18ddef" fill={marks.length === 1 ? `url(#${shadeId}-area)` : item.color} fillOpacity={marks.length === 1 ? 1 : 0.18} strokeWidth={2} />
        ))}
      </AreaChart>
    ) : kind === "line" ? (
      <LineChart data={plotted} margin={margin}>
        {axes}
        {marks.map((item) => (
          <Line key={item.key} type="monotone" dataKey={item.key} name={item.label} stroke={item.color} dot={false} strokeWidth={2} />
        ))}
      </LineChart>
    ) : (
      <BarChart data={plotted} margin={margin}>
        <defs>
          <linearGradient id={`${shadeId}-bar`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#0c6e78" />
            <stop offset="48%" stopColor="#1498a3" />
            <stop offset="100%" stopColor="#d9f7fb" />
          </linearGradient>
        </defs>
        {axes}
        {marks.map((item, index) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            name={item.label}
            fill={marks.length === 1 ? `url(#${shadeId}-bar)` : SHADE[index % SHADE.length]}
            maxBarSize={42}
            background={{ fill: "transparent" }}
            shape={<ClosedBar />}
          />
        ))}
      </BarChart>
    );
  return (
    <div role="img" aria-label={label} className="h-full w-full" style={{ minHeight: 220 }}>
      <div inert className="h-full w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chart}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function axisFor(scale: ChartScale, peak: number): {
  width: number;
  allowDecimals: boolean;
  domain?: [number, number];
  tickFormatter?: (value: number) => string;
} {
  if (scale === "currency") {
    return { width: 64, allowDecimals: false, domain: peak === 0 ? [0, 10000] : undefined, tickFormatter: (value) => `$${Math.round(value / 100)}` };
  }
  if (scale === "percent") {
    return { width: 48, allowDecimals: false, domain: [0, 100], tickFormatter: (value) => `${value}%` };
  }
  if (scale === "integer") {
    return { width: 36, allowDecimals: false };
  }
  return { width: 40, allowDecimals: true };
}

function ClosedBar(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  payload?: ChartRow;
  dataKey?: string | number;
  background?: { x?: number; y?: number; width?: number; height?: number };
}) {
  const key = String(props.dataKey ?? "");
  if (props.payload?.[`${key}__closed`] === 1 && props.background) {
    const box = props.background;
    return <rect x={box.x} y={box.y} width={box.width} height={box.height} fill="transparent" />;
  }
  return <Rectangle x={props.x} y={props.y} width={props.width} height={props.height} fill={props.fill} radius={[5, 5, 0, 0]} />;
}

function ChartTip({
  active,
  payload,
  label,
  formatCell,
}: {
  active?: boolean;
  payload?: { dataKey?: string | number; value?: string | number; color?: string; payload?: ChartRow }[];
  label?: string;
  formatCell: (key: string, value: string | number | null) => string;
}) {
  if (!active || !payload?.length) {
    return null;
  }
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-card-foreground shadow-[var(--shadow-floating)]">
      <p className="mb-1 font-medium">{label}</p>
      {payload.map((item) => {
        const key = String(item.dataKey);
        const closed = item.payload?.[`${key}__closed`] === 1;
        return <p key={key}>{formatCell(key, closed ? null : (item.value ?? null))}</p>;
      })}
    </div>
  );
}
