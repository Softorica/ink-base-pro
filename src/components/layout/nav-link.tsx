"use client";

import type { MouseEvent } from "react";
import Link from "next/link";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { NavItem } from "@/lib/navigation";

const linkClass =
  "flex origin-center items-center gap-3 rounded-lg px-3 py-2 text-sm transition-[transform,colors] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function motionOk() {
  return typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function tiltOnMove(event: MouseEvent<HTMLElement>) {
  if (!motionOk()) {
    return;
  }
  const rect = event.currentTarget.getBoundingClientRect();
  const offset = (event.clientY - rect.top) / rect.height - 0.5;
  const rotate = Math.max(-1, Math.min(1, offset)) * -8;
  event.currentTarget.style.transform = `perspective(480px) rotateX(${rotate.toFixed(2)}deg) scale(0.98)`;
}

export function tiltOnLeave(event: MouseEvent<HTMLElement>) {
  event.currentTarget.style.transform = "";
}

export function NavLink({
  item,
  active,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const className = active
    ? `${linkClass} bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-[inset_3px_0_0_var(--sidebar-primary)]`
    : `${linkClass} text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`;
  const link = (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      onClick={onNavigate}
      onMouseMove={tiltOnMove}
      onMouseLeave={tiltOnLeave}
      className={className}
    >
      <item.icon aria-hidden="true" className="size-5 shrink-0" />
      {collapsed ? null : <span>{item.label}</span>}
    </Link>
  );
  if (!collapsed) {
    return link;
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}
