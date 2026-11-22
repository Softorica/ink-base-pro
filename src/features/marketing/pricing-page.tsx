"use client";

import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PlanCards } from "@/features/marketing/plan-cards";
import { PlanComparison } from "@/features/marketing/plan-comparison";
import { PricingNotes } from "@/features/marketing/pricing-notes";
import { usePlans } from "@/features/marketing/use-plans";

export function PricingPage() {
  const t = useTranslations("marketing");

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-medium">{t("pricingPage.title")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("pricingPage.summary")}</p>
      </header>
      <PricingBody />
      <PricingNotes />
    </div>
  );
}

function PricingBody() {
  const t = useTranslations("marketing");
  const query = usePlans();

  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.isError) {
    return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;
  }
  const plans = query.data.data;
  if (plans.length === 0) {
    return <EmptyState title={t("pricingPage.empty")} />;
  }
  return (
    <div className="space-y-10">
      <PlanCards plans={plans} />
      <PlanComparison plans={plans} />
    </div>
  );
}
