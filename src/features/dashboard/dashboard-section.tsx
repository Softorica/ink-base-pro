import type { ReactNode } from "react";

export function DashboardSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-md border border-border bg-card shadow-sm">
      <div className="border-b border-border px-4 py-3">
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
