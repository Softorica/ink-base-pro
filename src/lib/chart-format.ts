import { formatMinor } from "@/lib/money";

export function formatChartValue(
  key: string,
  value: string | number | null,
  closed: string,
  percent: (amount: number) => string,
) {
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
