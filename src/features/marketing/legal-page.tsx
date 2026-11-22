"use client";

import { useTranslations } from "next-intl";

import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { NO_SCREEN } from "@/lib/navigation";

export function LegalPage({ page }: { page: "terms" | "privacy" }) {
  const t = useTranslations("marketing");

  return (
    <PlaceholderPage
      title={t(page)}
      moduleName={t("legalModule")}
      screenId={NO_SCREEN}
      detail={t("legalPending")}
    />
  );
}
