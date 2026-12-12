"use client";

import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";

export default function AftercarePage() {
  const t = useTranslations("portal");
  return <EmptyState title={t("aftercare")} description={t("availableSoon")} />;
}
