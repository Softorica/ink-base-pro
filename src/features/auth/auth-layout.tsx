"use client";

import Link from "next/link";
import { Receipt, Route, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ThemeMenu } from "@/components/layout/theme-menu";
import { StatusBadge } from "@/components/shared/status-badge";

const POINTS = [
  { id: "panelOne", icon: Route },
  { id: "panelTwo", icon: Wallet },
  { id: "panelThree", icon: Receipt },
] as const;

export function AuthLayout({ children }: { children: ReactNode }) {
  const product = useTranslations("product");
  const t = useTranslations("auth");
  const reports = useTranslations("reports");

  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]">
      <aside className="relative hidden overflow-hidden text-white lg:flex">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.22),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(45,212,191,0.45),transparent_32%),radial-gradient(circle_at_70%_78%,rgba(0,70,78,0.55),transparent_36%),linear-gradient(160deg,#0a8f86_0%,#007d88_42%,#04353a_100%)]"
        />
        <div aria-hidden="true" className="absolute -top-16 right-[12%] size-64 rounded-full bg-teal-200/30 blur-3xl" />
        <div aria-hidden="true" className="absolute bottom-10 left-[8%] size-48 rounded-full bg-emerald-300/20 blur-3xl" />
        <div aria-hidden="true" className="absolute top-1/3 right-[18%] size-40 rounded-full border border-white/20" />
        <div className="relative flex w-full flex-col px-10 py-8 xl:px-14">
          <Link
            href="/"
            className="flex w-fit items-center gap-3 rounded-md text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 text-xs font-semibold ring-1 ring-white/25">
              {product("mark")}
            </span>
            <span className="text-lg font-semibold tracking-tight">{product("name")}</span>
          </Link>
          <div className="flex flex-1 flex-col justify-center py-8">
            <h2 className="max-w-lg text-4xl leading-[1.05] font-semibold tracking-tight xl:text-5xl">{t("panelHeadline")}</h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/80">{t("panelSupport")}</p>
            <ul className="mt-8 max-w-md space-y-4">
              {POINTS.map(({ id, icon: Icon }) => (
                <li key={id} className="flex gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/12 ring-1 ring-white/20">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{t(id)}</span>
                    <span className="mt-0.5 block text-sm leading-5 text-white/75">{t(`${id}Body`)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex max-w-sm items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 shadow-[0_16px_40px_rgba(0,0,0,0.18)] backdrop-blur-md">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#04353a]">
                JC
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">Juniper Cole</span>
                <span className="block text-xs text-white/70">Today · 12:00</span>
              </span>
              <StatusBadge status="confirmed" label={reports("confirmed")} />
            </div>
          </div>
        </div>
      </aside>
      <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,rgba(0,125,136,0.16),transparent_34%),radial-gradient(circle_at_0%_100%,rgba(16,185,129,0.08),transparent_30%)]"
        />
        <header className="relative flex items-center justify-between px-4 py-4 sm:px-6 lg:justify-end">
          <Link href="/" className="text-base font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
            {product("name")}
          </Link>
          <ThemeMenu />
        </header>
        <main id="content" tabIndex={-1} className="relative flex flex-1 items-center justify-center px-4 py-6 pb-16 sm:px-6">
          <div className="w-full max-w-[26rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}
