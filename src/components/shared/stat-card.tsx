import type { ReactNode } from "react";

export function StatCard({
  icon,
  label,
  value,
  caption,
  sparkline,
  heading = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  caption?: string;
  sparkline?: ReactNode;
  heading?: boolean;
}) {
  const LabelTag = heading ? "h3" : "p";
  return (
    <article className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <LabelTag className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</LabelTag>
          <p className="nums mt-1 text-2xl font-semibold tracking-tight">{value}</p>
          {caption ? <p className="mt-1 text-sm text-muted-foreground">{caption}</p> : null}
        </div>
        <span className="inline-flex size-9 items-center justify-center rounded-md bg-[linear-gradient(180deg,#007d88,#00646d)] text-white">{icon}</span>
      </div>
      {sparkline ? <div className="mt-3">{sparkline}</div> : null}
    </article>
  );
}
