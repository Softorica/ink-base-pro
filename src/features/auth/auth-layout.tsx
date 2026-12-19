"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ThemeMenu } from "@/components/layout/theme-menu";
import { StatusBadge } from "@/components/shared/status-badge";

const POINTS = ["panelOne", "panelTwo", "panelThree"] as const;

export function AuthLayout({ children }: { children: ReactNode }) {
  const product = useTranslations("product");
  const t = useTranslations("auth");
  const reports = useTranslations("reports");

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-[linear-gradient(180deg,var(--color-teal-500),var(--color-teal-600))] p-10 text-white lg:flex">
        <Link href="/" className="text-lg font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          {product("name")}
        </Link>
        <div className="space-y-4">
          {POINTS.map((id) => (
            <div key={id}>
              <p className="font-medium">{t(id)}</p>
              <p className="mt-1 text-sm text-teal-50">{t(`${id}Body`)}</p>
            </div>
          ))}
        </div>
        <div className="pointer-events-none rounded-lg bg-white/10 p-3 text-sm">
          <p>Juniper Cole · 12:00</p>
          <StatusBadge status="confirmed" label={reports("confirmed")} />
        </div>
      </aside>
      <div className="flex min-h-full flex-col bg-background">
        <header className="flex items-center justify-between px-4 py-4">
          <Link href="/" className="text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
            {product("name")}
          </Link>
          <ThemeMenu />
        </header>
        <main id="content" tabIndex={-1} className="flex flex-1 items-start justify-center px-4 pb-20 sm:items-center">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}
