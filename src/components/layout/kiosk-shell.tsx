"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { AppHeader } from "@/components/layout/app-header";
import { RouteGuard } from "@/components/layout/route-guard";
import { SessionGuard } from "@/components/layout/session-guard";
import { visibleNav } from "@/lib/navigation";
import { organizationById } from "@/lib/session";
import { useSessionStore } from "@/stores/session-store";

export function KioskShell({ children }: { children: React.ReactNode }) {
  return (
    <SessionGuard mode="app">
      <KioskFrame>{children}</KioskFrame>
    </SessionGuard>
  );
}

function KioskFrame({ children }: { children: React.ReactNode }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  if (!organizationId) {
    return children;
  }
  const organization = organizationById(organizationId);
  const steps = visibleNav("kiosk", role, organization.ownerType);

  return (
    <div className="min-h-full bg-background">
      <AppHeader showMenu={false} />
      <div className="border-b border-border bg-card px-4">
        <nav aria-label={t("kiosk")} className="flex h-header items-center gap-2 overflow-x-auto">
          {steps.map((step) => {
            const active = pathname === step.href;
            return (
              <Link
                key={step.href}
                href={step.href}
                aria-current={active ? "step" : undefined}
                className={
                  active
                    ? "rounded-lg bg-sidebar-accent px-3 py-2 text-sm font-medium text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    : "rounded-lg px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                }
              >
                {step.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <main className="px-4 py-6 pb-16">
        <RouteGuard>{children}</RouteGuard>
      </main>
    </div>
  );
}
