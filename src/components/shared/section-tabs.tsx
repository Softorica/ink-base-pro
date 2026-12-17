"use client";

import Link from "next/link";

export function SectionTabs({
  label,
  tabs,
  className = "flex flex-wrap gap-2",
}: {
  label: string;
  className?: string;
  tabs: { id: string; label: string; hint?: string; href?: string; current: boolean; heading?: boolean; onSelect?: () => void }[];
}) {
  return (
    <div role="tablist" aria-label={label} className={className}>
      {tabs.map((tab) => {
        const className = `rounded-md border px-3 py-2 text-left text-card-foreground ${tab.current ? "border-primary bg-card" : "border-border bg-card"}`;
        const body = (
          <>
            {tab.current && tab.heading ? <h1 className="text-sm font-semibold">{tab.label}</h1> : <span className="block text-sm font-semibold">{tab.label}</span>}
            {tab.hint ? <span className="mt-1 block text-xs">{tab.hint}</span> : null}
          </>
        );
        if (tab.href) {
          return <Link key={tab.id} href={tab.href} role="tab" aria-selected={tab.current} aria-current={tab.current ? "page" : undefined} className={className}>{body}</Link>;
        }
        return <button key={tab.id} type="button" role="tab" aria-selected={tab.current} className={className} onClick={tab.onSelect}>{body}</button>;
      })}
    </div>
  );
}
