"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { navItemActive, type NavItem } from "@/lib/navigation";

const linkClass =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type AppSidebarProps = {
  items: NavItem[];
  open: boolean;
  collapsed: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleCollapsed: () => void;
};

export function AppSidebar({
  items,
  open,
  collapsed,
  onOpenChange,
  onToggleCollapsed,
}: AppSidebarProps) {
  const pathname = usePathname();
  const t = useTranslations("nav");

  return (
    <>
      <aside
        className={
          collapsed
            ? "fixed inset-y-0 left-0 z-30 hidden w-16 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex"
            : "fixed inset-y-0 left-0 z-30 hidden w-sidebar flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex"
        }
      >
        <Brand collapsed={collapsed} />
        <SidebarNav
          pathname={pathname}
          items={items}
          collapsed={collapsed}
          label={t("label")}
          className="min-h-0 flex-1 overflow-y-auto pb-16"
        />
        <div className="mt-auto shrink-0 border-t border-sidebar-border p-2">
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start focus-visible:ring-2 focus-visible:ring-ring"
            aria-pressed={collapsed}
            aria-label={collapsed ? t("expand") : t("collapse")}
            onClick={onToggleCollapsed}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            {collapsed ? null : <span>{t("collapse")}</span>}
          </Button>
        </div>
      </aside>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="w-sidebar bg-sidebar p-0 text-sidebar-foreground">
          <SheetHeader className="sr-only">
            <SheetTitle>{t("label")}</SheetTitle>
          </SheetHeader>
          <Brand collapsed={false} />
          <SidebarNav
            pathname={pathname}
            items={items}
            collapsed={false}
            label={t("label")}
            className="min-h-0 flex-1 overflow-y-auto pb-16"
            onNavigate={() => onOpenChange(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}

function Brand({ collapsed }: { collapsed: boolean }) {
  const t = useTranslations("product");

  return (
    <div className="flex h-header shrink-0 items-center border-b border-sidebar-border px-4">
      <Link
        href="/dashboard"
        className="truncate text-lg font-medium text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {collapsed ? t("mark") : t("name")}
      </Link>
    </div>
  );
}

function SidebarNav({
  pathname,
  items,
  collapsed,
  label,
  className,
  onNavigate,
}: {
  pathname: string;
  items: NavItem[];
  collapsed: boolean;
  label: string;
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label={label} className={`flex flex-col gap-1 p-2 ${className ?? ""}`}>
      {items.map((item) => (
        <NavLink
          key={item.href}
          item={item}
          active={navItemActive(pathname, item.href)}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

function NavLink({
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
    ? `${linkClass} bg-sidebar-accent font-medium text-sidebar-accent-foreground`
    : `${linkClass} text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`;
  const icon = <item.icon aria-hidden="true" className="size-4 shrink-0" />;
  const link = (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      onClick={onNavigate}
      className={className}
    >
      {icon}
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
