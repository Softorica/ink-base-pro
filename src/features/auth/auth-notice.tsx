import type { ReactNode } from "react";

const TONE = {
  danger: "bg-[var(--danger-soft)] text-[var(--danger-strong)]",
  success: "bg-[var(--success-soft)] text-[var(--success-strong)]",
  info: "bg-[var(--info-soft)] text-[var(--info-strong)]",
} as const;

export function AuthNotice({
  role,
  tone,
  children,
}: {
  role: "alert" | "status";
  tone: keyof typeof TONE;
  children: ReactNode;
}) {
  return <p role={role} className={`rounded-lg px-4 py-3 text-sm ${TONE[tone]}`}>{children}</p>;
}
