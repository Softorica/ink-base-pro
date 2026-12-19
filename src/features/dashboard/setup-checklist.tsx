"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { SectionCard } from "@/components/shared/section-card";
import { Progress } from "@/components/ui/progress";

const ITEMS = [
  "publishProfile",
  "addService",
  "configureCalendar",
  "setTaxes",
  "connectPayments",
  "testBooking",
  "enableNotifications",
] as const;

export function SetupChecklist({ items }: { items: { id: string; done: boolean; href: string }[] }) {
  const t = useTranslations("dashboard");
  const done = ITEMS.filter((id) => items.find((entry) => entry.id === id)?.done).length;
  return (
    <SectionCard id="dashboard-checklist" title={t("checklist")} description={t("checklistHint")}>
      <Progress value={Math.round((done / ITEMS.length) * 100)} label={t("checklist")} />
      <ul className="space-y-2">
        {ITEMS.map((id) => {
          const item = items.find((entry) => entry.id === id);
          return (
            <li key={id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm">
              <Link href={item?.href ?? "/dashboard"} className="underline-offset-4 hover:underline">{t(`checks.${id}`)}</Link>
              <span>{item?.done ? t("done") : t("open")}</span>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}
