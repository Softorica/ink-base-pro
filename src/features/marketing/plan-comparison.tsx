"use client";

import { useTranslations } from "next-intl";

import { PlanName } from "@/features/marketing/plan-labels";
import { formatMinor } from "@/lib/money";
import type { Plan } from "@/types";

export function PlanComparison({ plans }: { plans: Plan[] }) {
  const t = useTranslations("marketing");

  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-medium">{t("pricingPage.comparison")}</h2>
      <div className="overflow-x-auto rounded-md border border-border lg:overflow-visible">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="sr-only">{t("pricingPage.comparison")}</caption>
          <thead className="bg-card">
            <tr>
              <th scope="col" className="sticky top-16 z-10 bg-card px-4 py-3 font-medium">
                {t("pricing")}
              </th>
              {plans.map((plan) => (
                <th key={plan.id} scope="col" className="sticky top-16 z-10 bg-card px-4 py-3 font-medium">
                  <PlanName id={plan.id} fallback={plan.name} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row label={t("pricingPage.price")}>
              {plans.map((plan) => formatMinor(plan.monthlyPriceCents, plan.currency))}
            </Row>
            <Row label={t("pricingPage.seats")}>{plans.map((plan) => String(plan.seats))}</Row>
            <Row label={t("pricingPage.branches")}>
              {plans.map((plan) => String(plan.branches))}
            </Row>
            <Row label={t("pricingPage.trial")}>
              {plans.map((plan) => t("pricingPage.trialDays", { days: plan.trialDays }))}
            </Row>
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: string[] }) {
  return (
    <tr className="border-t border-border">
      <th scope="row" className="px-4 py-3 font-medium">
        {label}
      </th>
      {children.map((value, index) => (
        <td key={`${label}-${index}`} className="px-4 py-3">
          {value}
        </td>
      ))}
    </tr>
  );
}
