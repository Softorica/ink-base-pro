"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { useKioskStore } from "./kiosk-store";

export function KioskDone() {
  const t = useTranslations("kiosk");
  const router = useRouter();
  const reset = useKioskStore((state) => state.reset);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      reset();
      router.replace("/kiosk");
    }, 15_000);
    return () => window.clearTimeout(timer);
  }, [reset, router]);

  return (
    <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
      <h1 className="text-4xl font-semibold">{t("done")}</h1>
      <p className="text-lg">{t("doneBody")}</p>
    </div>
  );
}
