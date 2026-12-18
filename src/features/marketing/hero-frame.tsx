"use client";

import { useTranslations } from "next-intl";

import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { clients } from "@/mocks/clients";
import { services } from "@/mocks/services";
import { formatMinor } from "@/lib/money";

const SLOTS = [
  { clientId: "cli_juniper", time: "12:00" },
  { clientId: "cli_alex", time: "13:00" },
  { clientId: "cli_miles", time: "14:00" },
] as const;

export function HeroFrame() {
  const t = useTranslations("marketing");
  const reports = useTranslations("reports");
  const product = useTranslations("product");
  const flash = services.find((item) => item.id === "svc_flash");
  const price = flash ? formatMinor(flash.price.amountMinor, flash.price.currency) : "";

  return (
    <div aria-hidden="true" className="pointer-events-none overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-floating)]">
      <div className="flex items-center gap-2 border-b border-border bg-muted px-3 py-2">
        <span className="size-2 rounded-full bg-neutral-300" />
        <span className="size-2 rounded-full bg-neutral-300" />
        <span className="size-2 rounded-full bg-neutral-300" />
        <span className="ml-2 text-xs text-muted-foreground">{product("name")}</span>
      </div>
      <div className="grid gap-3 p-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
        <ul className="space-y-2 rounded-md border border-border p-2">
          {SLOTS.map((slot) => (
            <li key={slot.clientId} className="rounded-md bg-teal-50 px-2 py-1 text-xs text-teal-800 dark:bg-teal-900 dark:text-teal-50">
              <p className="nums">{slot.time}</p>
              <p>{clients.find((item) => item.id === slot.clientId)?.displayName}</p>
            </li>
          ))}
        </ul>
        <div className="space-y-3">
          <StatCard
            icon={<span className="text-xs font-semibold">IB</span>}
            label={flash?.name ?? t("pricingPage.price")}
            value={price}
            caption={flash?.category ?? t("pricingPage.price")}
            sparkline={<Spark />}
          />
          <div className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
            <span>{flash?.name}</span>
            <StatusBadge status="confirmed" label={reports("confirmed")} />
          </div>
          <div className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
            <span className="nums">{price}</span>
            <StatusBadge status="pending" label={reports("pending")} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Spark() {
  return (
    <svg viewBox="0 0 120 28" className="h-7 w-full text-teal-600 dark:text-teal-200" aria-hidden="true">
      <path d="M2 22 L24 18 L46 20 L68 10 L90 14 L118 6" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
