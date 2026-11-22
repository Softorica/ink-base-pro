"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { FeatureLabel, PlanName } from "@/features/marketing/plan-labels";
import { formatMinor } from "@/lib/money";
import type { Plan } from "@/types";

export function PlanCards({ plans }: { plans: Plan[] }) {
  const t = useTranslations("marketing");

  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {plans.map((plan) => (
        <li key={plan.id} className="flex flex-col rounded-md border border-border bg-card p-5">
          <h2 className="text-lg font-medium">
            <PlanName id={plan.id} fallback={plan.name} />
          </h2>
          <p className="mt-3 text-2xl font-medium">
            {formatMinor(plan.monthlyPriceCents, plan.currency)}
          </p>
          <p className="text-sm text-muted-foreground">{t("pricingPage.perMonth")}</p>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between gap-3">
              <dt>{t("pricingPage.seats")}</dt>
              <dd>{plan.seats}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t("pricingPage.branches")}</dt>
              <dd>{plan.branches}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t("pricingPage.trial")}</dt>
              <dd>{t("pricingPage.trialDays", { days: plan.trialDays })}</dd>
            </div>
          </dl>
          <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
            {plan.features.map((feature) => (
              <li key={feature}>
                <FeatureLabel id={feature} />
              </li>
            ))}
          </ul>
          <Button asChild className="mt-5">
            <Link href={`/signup?plan=${plan.id}`}>{t("pricingPage.choose")}</Link>
          </Button>
        </li>
      ))}
    </ul>
  );
}
