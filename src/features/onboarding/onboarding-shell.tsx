"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ThemeMenu } from "@/components/layout/theme-menu";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/features/auth/use-sign-out";
import { ONBOARDING_STEPS, type OnboardingStep } from "@/schemas/onboarding";

export function OnboardingShell({ step, children }: { step: OnboardingStep; children: ReactNode }) {
  const t = useTranslations("onboarding");
  const product = useTranslations("product");
  const signOut = useSignOut();
  const index = ONBOARDING_STEPS.indexOf(step) + 1;

  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="flex items-center justify-between gap-2 px-4 py-4">
        <Link href="/" className="text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {product("name")}
        </Link>
        <div className="flex items-center gap-2">
          <ThemeMenu />
          <Button type="button" variant="outline" size="sm" onClick={signOut}>
            {t("signOut")}
          </Button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16">
        <p className="text-sm text-muted-foreground">{t("progress", { current: index, total: ONBOARDING_STEPS.length })}</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className="h-full bg-primary" style={{ width: `${(index / ONBOARDING_STEPS.length) * 100}%` }} />
        </div>
        <ol className="mt-3 flex flex-wrap gap-2">
          {ONBOARDING_STEPS.map((item) => (
            <li key={item}>
              <Link
                href={`/onboarding/${item}`}
                aria-current={item === step ? "step" : undefined}
                className={
                  item === step
                    ? "rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground"
                    : "rounded-full px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
                }
              >
                {t(`steps.${item}`)}
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}
