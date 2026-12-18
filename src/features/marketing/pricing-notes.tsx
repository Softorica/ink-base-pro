"use client";

import { useTranslations } from "next-intl";

const QUESTIONS = ["card", "trial", "final"] as const;
const FEES = ["subscription", "processing", "separate"] as const;

export function PricingNotes() {
  const t = useTranslations("marketing");

  return (
    <div className="space-y-10">
      <p className="text-sm text-muted-foreground">{t("pricingPage.sampleNote")}</p>
      <p className="text-sm text-muted-foreground">{t("pricingPage.sampleLimits")}</p>
      <section className="space-y-3">
        <h2 className="text-2xl font-medium">{t("pricingPage.faqTitle")}</h2>
        <div className="space-y-3">
          {QUESTIONS.map((id) => (
            <details key={id} className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer font-medium">
                {t(`pricingPage.${id}Title`)}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{t(`pricingPage.${id}Body`)}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-medium">{t("pricingPage.feesTitle")}</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {FEES.map((id) => (
            <li key={id} className="rounded-lg border border-border bg-card p-4">
              <h3 className="font-medium">{t(`fees.${id}Title`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(`fees.${id}Body`)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
