"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

export function PortalScreen() {
  const t = useTranslations("subscription");
  return (
    <section className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-xl font-semibold">{t("portalTitle")}</h1>
      <p className="text-sm">{t("portalBody")}</p>
      <p>Visa ···· 4242</p>
      <Link href="/subscription" className="text-sm text-primary">{t("back")}</Link>
    </section>
  );
}
