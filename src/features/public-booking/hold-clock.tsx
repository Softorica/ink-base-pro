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
  return <p className="text-sm">{t("expires", { time: `${minutes}:${seconds}` })}</p>;
}
