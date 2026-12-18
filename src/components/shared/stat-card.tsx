import type { ReactNode } from "react";

export function StatCard({
  icon,
  label,
  value,
  caption,
  sparkline,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  caption?: string;
  sparkline?: ReactNode;
}) {
  return (
    <article className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
          <p className="nums mt-1 text-2xl font-semibold tracking-tight">{value}</p>
          {caption ? <p className="mt-1 text-sm text-muted-foreground">{caption}</p> : null}
        </div>
        <span className="inline-flex size-9 items-center justify-center rounded-md bg-teal-50 text-teal-700 dark:bg-teal-900 dark:text-teal-100">{icon}</span>
      </div>
      {sparkline ? <div className="mt-3">{sparkline}</div> : null}
    </article>
  );
}
