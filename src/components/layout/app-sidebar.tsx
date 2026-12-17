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
import { FinanceGroup } from "@/components/layout/nav-group";
import { NavLink } from "@/components/layout/nav-link";
import { navItemActive, type NavItem } from "@/lib/navigation";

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
    <div className="flex h-header shrink-0 items-center border-b border-sidebar-border px-3">
      <Link
        href="/dashboard"
        className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
          {t("mark")}
        </span>
        {collapsed ? null : <span className="truncate text-base font-semibold text-sidebar-foreground">{t("name")}</span>}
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
    <nav aria-label={label} className={`flex flex-col gap-0.5 px-4 py-4 ${className ?? ""}`}>
      {items.map((item, index) => {
        if (item.group !== "finance") {
          return (
            <NavLink
              key={item.href}
              item={item}
              active={navItemActive(pathname, item.href)}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          );
        }
        if (items.findIndex((entry) => entry.group === "finance") !== index) {
          return null;
        }
        return (
          <FinanceGroup
            key="finance"
            items={items.filter((entry) => entry.group === "finance")}
            pathname={pathname}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        );
      })}
    </nav>
  );
}
