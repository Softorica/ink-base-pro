"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

const linkClass =
  "rounded-lg px-1 py-2 text-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function MarketingFooter() {
  const t = useTranslations("marketing");
  const product = useTranslations("product");

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-medium text-foreground">{product("name")}</p>
          <p className="mt-1 max-w-sm">{t("home.summary")}</p>
        </div>
        <nav aria-label={t("legalModule")} className="flex flex-wrap gap-4">
          <Link href="/terms" className={linkClass}>
            {t("terms")}
          </Link>
          <Link href="/privacy" className={linkClass}>
            {t("privacy")}
          </Link>
          <Link href="/pricing" className={linkClass}>
            {t("pricing")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
