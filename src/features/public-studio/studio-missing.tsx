"use client";

import { useTranslations } from "next-intl";

export function StudioMissing() {
  const t = useTranslations("publicSite");

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-semibold">{t("notFound")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("notFoundBody")}</p>
    </main>
  );
}
