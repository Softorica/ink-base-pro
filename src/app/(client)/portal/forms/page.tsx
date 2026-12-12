"use client";

import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";

export default function FormsPage() {
  const t = useTranslations("portal");
  return <EmptyState title={t("forms")} description={t("availableSoon")} />;
}
