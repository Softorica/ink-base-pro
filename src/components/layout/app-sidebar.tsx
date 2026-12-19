"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useTranslations } from "next-intl";

import { InitialAvatar } from "@/components/shared/initial-avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import type { NavItem } from "@/lib/navigation";

type AppSidebarProps = {
  items: NavItem[];
  open: boolean;
  collapsed: boolean;
  organization: string;
  branch: string;
  accountName: string;
  roleLabel: string;
  onOpenChange: (open: boolean) => void;
  onToggleCollapsed: () => void;
};

export function AppSidebar({
  items,
  open,
  collapsed,
  organization,
  branch,
  accountName,
  roleLabel,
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
        <WorkspaceCard collapsed={collapsed} organization={organization} branch={branch} />
        <SidebarNav
          pathname={pathname}
          items={items}
          collapsed={collapsed}
          label={t("label")}
          className="min-h-0 flex-1 overflow-y-auto pb-16"
        />
        <div className="mt-auto shrink-0 space-y-2 border-t border-sidebar-border p-2">
          <AccountCard collapsed={collapsed} name={accountName} role={roleLabel} />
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
          <WorkspaceCard collapsed={false} organization={organization} branch={branch} />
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

function WorkspaceCard({ collapsed, organization, branch }: { collapsed: boolean; organization: string; branch: string }) {
  return (
    <div className="mx-2 mt-3 flex items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent px-2 py-2">
      <InitialAvatar name={organization || "Studio"} size="sm" />
      {collapsed ? null : (
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{organization}</span>
          <span className="block truncate text-xs text-muted-foreground">{branch}</span>
        </span>
      )}
    </div>
  );
}

function AccountCard({ collapsed, name, role }: { collapsed: boolean; name: string; role: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg px-2 py-1">
      <InitialAvatar name={name || role || "User"} size="sm" />
      {collapsed ? null : (
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{name}</span>
          <span className="block truncate text-xs text-muted-foreground">{role}</span>
        </span>
      )}
    </div>
  );
}
