"use client";

import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

export function LoadingState() {
  const t = useTranslations("states");

  return (
    <div role="status" aria-live="polite" aria-label={t("loading")} className="space-y-3">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}
