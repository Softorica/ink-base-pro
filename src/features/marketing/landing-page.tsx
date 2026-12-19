"use client";

import Link from "next/link";
import { CalendarClock, Clock, FileCheck2, MessageSquare, PenLine, Receipt, ShieldCheck, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { HeroFrame } from "@/features/marketing/hero-frame";

const STEPS = ["inquiry", "consultation", "design", "deposit", "consent", "session", "invoice", "aftercare"] as const;
const STEP_ICONS = { inquiry: MessageSquare, consultation: CalendarClock, design: PenLine, deposit: Wallet, consent: ShieldCheck, session: Clock, invoice: Receipt, aftercare: FileCheck2 };
const BENTO = ["payments", "invoice", "consent", "deposit", "session", "portal", "kiosk"] as const;
const AUDIENCES = ["solo", "small", "multi"] as const;
const TRUST = ["payments", "invoice", "consent", "deposit"] as const;
const QUESTIONS = ["card", "trial", "final"] as const;

export function LandingPage() {
  const t = useTranslations("marketing");

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-2xl border border-border px-5 py-10 sm:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,var(--color-teal-100),transparent_50%)] dark:bg-[radial-gradient(circle_at_top_left,color-mix(in_srgb,var(--color-teal-600)_40%,transparent),transparent_55%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="relative grid items-center gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="text-sm font-medium text-primary">{t("home.eyebrow")}</p>
            <h1 className="text-display">{t("home.title")}</h1>
            <p className="max-w-2xl text-muted-foreground">{t("home.summary")}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild><Link href="/signup">{t("createStudio")}</Link></Button>
              <Button asChild variant="outline"><Link href="/login">{t("signIn")}</Link></Button>
            </div>
          </div>
          <HeroFrame />
        </div>
      </section>

      <section className="reveal space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-medium">{t("home.valueTitle")}</h2>
          <p className="max-w-2xl text-muted-foreground">{t("home.valueSummary")}</p>
        </div>
        <ol className="flex gap-3 overflow-x-auto pb-2">
          {STEPS.map((step, index) => {
            const Icon = STEP_ICONS[step];
            return (
            <li key={step} className="min-w-44 flex-1 rounded-lg border border-border bg-card p-4">
              <Icon aria-hidden="true" className="size-4 text-primary" />
              <p className="nums mt-2 text-sm text-primary">{index + 1}</p>
              <h3 className="mt-1 font-medium">{t(`steps.${step}`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(`steps.${step}Body`)}</p>
            </li>
            );
          })}
        </ol>
      </section>

      <section className="reveal space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-medium">{t("home.featuresTitle")}</h2>
          <p className="max-w-2xl text-muted-foreground">{t("home.featuresSummary")}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-4">
          {BENTO.map((item) => (
            <li key={item} className={item === "payments" || item === "invoice" ? "rounded-lg border border-border bg-card p-4 md:col-span-2" : "rounded-lg border border-border bg-card p-4"}>
              <h3 className="font-medium">{item === "portal" || item === "kiosk" ? t(`home.${item}Title`) : item === "payments" ? t("highlights.payments") : t(`steps.${item}`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item === "portal" || item === "kiosk" ? t(`home.${item}Body`) : item === "payments" ? t("highlights.paymentsBody") : t(`steps.${item}Body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="reveal space-y-4">
        <h2 className="text-2xl font-medium">{t("home.audiencesTitle")}</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {AUDIENCES.map((item) => (
            <li key={item} className="rounded-lg border border-border bg-card p-4">
              <h3 className="font-medium">{t(`home.${item}Title`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(`home.${item}Body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="reveal space-y-4">
        <h2 className="text-2xl font-medium">{t("home.trustTitle")}</h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {TRUST.map((item) => (
            <li key={item} className="rounded-lg border border-border bg-card p-4">
              <h3 className="font-medium">{item === "payments" ? t("highlights.payments") : t(`steps.${item}`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item === "payments" ? t("highlights.paymentsBody") : t(`steps.${item}Body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="reveal space-y-3">
        <h2 className="text-2xl font-medium">{t("pricingPage.faqTitle")}</h2>
        {QUESTIONS.map((id) => (
          <details key={id} className="rounded-lg border border-border bg-card px-4 py-3">
            <summary className="cursor-pointer font-medium">{t(`pricingPage.${id}Title`)}</summary>
            <p className="mt-2 text-sm text-muted-foreground">{t(`pricingPage.${id}Body`)}</p>
          </details>
        ))}
      </section>

      <section className="reveal rounded-2xl border border-border bg-teal-50 px-6 py-8 dark:bg-teal-900">
        <h2 className="text-2xl font-medium text-teal-900 dark:text-teal-50">{t("home.finalTitle")}</h2>
        <p className="mt-2 max-w-2xl text-teal-800 dark:text-teal-100">{t("home.finalSummary")}</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button asChild><Link href="/signup">{t("createStudio")}</Link></Button>
          <Button asChild variant="outline"><Link href="/pricing">{t("home.seePricing")}</Link></Button>
        </div>
      </section>
    </div>
  );
}
