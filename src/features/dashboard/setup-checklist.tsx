"use client";

import { useTranslations } from "next-intl";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DashboardSection } from "@/features/dashboard/dashboard-section";

const ITEMS = [
  "publishProfile",
  "addService",
  "configureCalendar",
  "setTaxes",
  "connectPayments",
  "testBooking",
  "enableNotifications",
] as const;

export function SetupChecklist({ items }: { items: { id: string; done: boolean }[] }) {
  const t = useTranslations("dashboard");
  return (
    <DashboardSection id="dashboard-checklist" title={t("checklist")}>
      <Card>
        <CardHeader>
          <p className="text-sm text-muted-foreground">{t("checklistHint")}</p>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {ITEMS.map((id) => {
              const item = items.find((entry) => entry.id === id);
              return (
                <li key={id} className="flex items-center justify-between text-sm">
                  <span>{t(`checks.${id}`)}</span>
                  <span>{item?.done ? t("done") : t("open")}</span>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </DashboardSection>
  );
}
