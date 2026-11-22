import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { LoadingState } from "@/components/shared/loading-state";
import { OnboardingWizard } from "@/features/onboarding/wizard";
import { isOnboardingStep } from "@/schemas/onboarding";

export async function generateMetadata({ params }: { params: Promise<{ step: string }> }): Promise<Metadata> {
  const { step } = await params;
  const t = await getTranslations("onboarding");
  return { title: t("metaTitle"), description: isOnboardingStep(step) ? t(`steps.${step}`) : t("metaDescription") };
}

export default function OnboardingStepPage({ params }: { params: Promise<{ step: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <OnboardingStep params={params} />
    </Suspense>
  );
}

async function OnboardingStep({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params;
  if (!isOnboardingStep(step)) {
    notFound();
  }
  return <OnboardingWizard step={step} />;
}
