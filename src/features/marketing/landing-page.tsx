"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

const STEPS = [
  "inquiry",
  "consultation",
  "design",
  "deposit",
  "consent",
  "session",
  "invoice",
  "aftercare",
] as const;

const HIGHLIGHTS = ["lifecycle", "services", "tenants", "payments"] as const;

export function LandingPage() {
  const t = useTranslations("marketing");

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-4">
          <p className="text-sm font-medium text-primary">{t("home.eyebrow")}</p>
          <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{t("home.title")}</h1>
          <p className="max-w-2xl text-muted-foreground">{t("home.summary")}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/signup">{t("createStudio")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/login">{t("signIn")}</Link>
            </Button>
          </div>
        </div>
        <LifecycleMark />
      </section>

      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-medium">{t("home.valueTitle")}</h2>
          <p className="max-w-2xl text-muted-foreground">{t("home.valueSummary")}</p>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2">
          {STEPS.map((step, index) => (
            <li key={step} className="rounded-md border border-border bg-card p-4">
              <p className="text-sm text-primary">{index + 1}</p>
              <h3 className="mt-1 font-medium">{t(`steps.${step}`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(`steps.${step}Body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-medium">{t("home.featuresTitle")}</h2>
          <p className="max-w-2xl text-muted-foreground">{t("home.featuresSummary")}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {HIGHLIGHTS.map((item) => (
            <li key={item} className="rounded-md border border-border bg-card p-4">
              <h3 className="font-medium">{t(`highlights.${item}`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(`highlights.${item}Body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-md border border-border bg-card p-6">
        <h2 className="text-2xl font-medium">{t("home.finalTitle")}</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">{t("home.finalSummary")}</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/signup">{t("createStudio")}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/pricing">{t("home.seePricing")}</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

function LifecycleMark() {
  return (
    <div aria-hidden="true" className="mx-auto grid w-full max-w-64 grid-cols-4 gap-3">
      {STEPS.map((step) => (
        <span key={step} className="flex h-16 items-end rounded-md bg-primary/15 p-2">
          <span className="h-2 w-full rounded-full bg-primary" />
        </span>
      ))}
    </div>
  );
}
