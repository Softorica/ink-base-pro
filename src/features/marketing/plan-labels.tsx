"use client";

import { useTranslations } from "next-intl";

import { isFeatureId, isPlanId } from "@/features/marketing/plan-copy";

export function PlanName({ id, fallback }: { id: string; fallback: string }) {
  const t = useTranslations("marketing.names");
  if (!isPlanId(id)) {
    return fallback;
  }
  return t(id);
}

export function FeatureLabel({ id }: { id: string }) {
  const t = useTranslations("marketing.features");
  if (!isFeatureId(id)) {
    return null;
  }
  return t(id);
}
