import type { ReactNode } from "react";

export function StatStrip({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border border-border bg-card px-4 py-3 shadow-sm">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{item.label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

export function RecordTable({ headers, template, children }: { headers: string[]; template: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <div className={`hidden gap-3 border-b border-border bg-muted/40 px-4 py-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase md:grid ${template}`}>
        {headers.map((header) => <span key={header}>{header}</span>)}
      </div>
      <ul className="divide-y divide-border">{children}</ul>
    </div>
  );
}

export function StatusPill({ children }: { children: ReactNode }) {
  return <span className="inline-flex w-fit rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-medium text-primary">{children}</span>;
}
