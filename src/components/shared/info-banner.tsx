import type { ReactNode } from "react";

const TONE = {
  info: "bg-[var(--info-soft)] text-[var(--info-strong)]",
  success: "bg-[var(--success-soft)] text-[var(--success-strong)]",
  warning: "bg-[var(--warning-soft)] text-[var(--warning-strong)]",
  danger: "bg-[var(--danger-soft)] text-[var(--danger-strong)]",
} as const;

export function InfoBanner({ tone, children }: { tone: keyof typeof TONE; children: ReactNode }) {
  return <div role="status" className={`rounded-lg px-4 py-3 text-sm ${TONE[tone]}`}>{children}</div>;
}
