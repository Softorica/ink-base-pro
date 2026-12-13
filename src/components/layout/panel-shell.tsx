"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { RouteGuard } from "@/components/layout/route-guard";
import { SessionGuard } from "@/components/layout/session-guard";
import { ErrorState } from "@/components/shared/error-state";
import { useWorkspace } from "@/hooks/use-workspace";
import { visibleNav, type Surface } from "@/lib/navigation";
import { organizationById } from "@/lib/session";
import { useSessionStore } from "@/stores/session-store";
import { useUiStore } from "@/stores/ui-store";

export function PanelShell({
  surface,
  children,
}: {
  surface: Surface;
  children: React.ReactNode;
}) {
  return (
    <SessionGuard mode="app">
      <PanelFrame surface={surface}>{children}</PanelFrame>
    </SessionGuard>
  );
}

function PanelFrame({ surface, children }: { surface: Surface; children: React.ReactNode }) {
  const t = useTranslations("admin");
  const [menuOpen, setMenuOpen] = useState(false);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  if (!organizationId) {
    return children;
  }
  const organization = organizationById(organizationId);
  const suspended = surface === "studio" && organization.tenantState === "suspended";
  const items = visibleNav(surface, role, organization.ownerType, organization.id);

  return (
    <div className="min-h-full bg-background">
      <AppSidebar
        items={items}
        open={menuOpen}
        collapsed={collapsed}
        onOpenChange={setMenuOpen}
        onToggleCollapsed={toggleSidebar}
      />
      <div className={collapsed ? "min-h-full md:pl-16" : "min-h-full md:pl-sidebar"}>
        <AppHeader onMenu={() => setMenuOpen(true)} />
        <main className="px-4 py-6 pb-16 md:px-6">
          <WorkspaceStatus />
          {suspended ? <p role="status">{t("suspendedBanner")}</p> : <RouteGuard>{children}</RouteGuard>}
        </main>
      </div>
    </div>
  );
}

function WorkspaceStatus() {
  const { organization, branch } = useWorkspace();
  if (!organization.isError && !branch.isError) {
    return null;
  }
  return (
    <div className="mb-4">
      <ErrorState
        onRetry={() => {
          void organization.refetch();
          void branch.refetch();
        }}
      />
    </div>
  );
}
