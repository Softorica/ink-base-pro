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
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden text-white lg:flex">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.2),transparent_36%),linear-gradient(165deg,var(--color-teal-500),var(--color-teal-600)_58%,#04353a)]"
        />
        <div className="relative flex w-full flex-col px-12 py-8 xl:px-16">
          <Link
            href="/"
            className="flex w-fit items-center gap-3 rounded-md text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-white/15 text-xs font-semibold">
              {product("mark")}
            </span>
            <span className="text-lg font-medium">{product("name")}</span>
          </Link>
          <div className="flex flex-1 flex-col justify-center py-10">
            <ul className="max-w-md space-y-6">
              {POINTS.map((id, index) => (
                <li key={id} className="border-l border-white/30 pl-4">
                  <p className="text-xs font-medium tracking-[0.14em] text-white/65">0{index + 1}</p>
                  <p className="mt-1 text-lg font-medium">{t(id)}</p>
                  <p className="mt-1 max-w-sm text-sm leading-6 text-white/80">{t(`${id}Body`)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex max-w-sm items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#04353a]">
                JC
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">Juniper Cole</span>
                <span className="block text-xs text-white/70">12:00</span>
              </span>
              <StatusBadge status="confirmed" label={reports("confirmed")} />
            </div>
          </div>
        </div>
      </aside>
      <div className="flex min-h-full flex-col bg-background">
        <header className="flex items-center justify-between px-4 py-4 lg:justify-end">
          <Link href="/" className="text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
            {product("name")}
          </Link>
          <ThemeMenu />
        </header>
        <main id="content" tabIndex={-1} className="flex flex-1 items-center justify-center px-4 py-8 pb-16">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}
