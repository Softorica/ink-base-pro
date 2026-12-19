"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export function HoldClock({ expiresAt }: { expiresAt: string | null }) {
  const t = useTranslations("publicBooking");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const left = Math.max(0, Date.parse(expiresAt ?? "") - now);
  if (!expiresAt || left === 0) {
    return <p className="text-sm text-destructive">{t("expired")}</p>;
  }
  const minutes = Math.floor(left / 60000);
  const seconds = Math.floor((left % 60000) / 1000).toString().padStart(2, "0");
  const ratio = Math.min(100, Math.round((left / (10 * 60 * 1000)) * 100));
  return (
    <p className="flex items-center gap-3 text-sm">
      <span aria-hidden="true" className="inline-grid size-10 place-items-center rounded-full" style={{ background: `conic-gradient(var(--color-teal-500) ${ratio}%, var(--muted) 0)` }} />
      {t("expires", { time: `${minutes}:${seconds}` })}
    </p>
  );
}
