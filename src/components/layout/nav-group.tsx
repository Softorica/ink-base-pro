"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { NavLink, tiltOnLeave, tiltOnMove } from "@/components/layout/nav-link";
import { navItemActive, type NavItem } from "@/lib/navigation";

export function FinanceGroup({
  items,
  pathname,
  collapsed,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const childActive = items.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  const [open, setOpen] = useState(childActive);
  if (collapsed) {
    return items.map((item) => (
      <NavLink key={item.href} item={item} active={navItemActive(pathname, item.href)} collapsed onNavigate={onNavigate} />
    ));
  }
  return (
    <div>
      <button
        type="button"
        className="flex w-full origin-center items-center justify-between rounded-lg px-3 py-2 text-sm text-sidebar-foreground transition-transform duration-150 ease-out hover:bg-sidebar-accent"
        onMouseMove={tiltOnMove}
        onMouseLeave={tiltOnLeave}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Finance
        <ChevronDown aria-hidden="true" className={open ? "size-4 rotate-180" : "size-4"} />
      </button>
      <div hidden={!open} className="flex flex-col gap-1 ps-3">
        {items.map((item) => (
          <NavLink key={item.href} item={item} active={navItemActive(pathname, item.href)} collapsed={false} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}
