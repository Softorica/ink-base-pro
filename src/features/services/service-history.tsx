"use client";

import { useTranslations } from "next-intl";

import type { ServiceDetail } from "@/schemas/catalog-view";

export function ServiceHistory({ items, timeZone }: { items: ServiceDetail["history"]; timeZone: string }) {
  const t = useTranslations("catalog");

  return (
    <section aria-labelledby="history-heading" className="space-y-2 rounded-md border border-border p-3">
      <h2 id="history-heading" className="text-sm font-semibold">{t("history")}</h2>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">{t("noHistory")}</p> : null}
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={`${item.at}-${item.action}-${item.summary}`} className="text-sm">
            {formatWhen(item.at, timeZone)} · {item.actor} · {t(`actions.${item.action}`)} · {item.summary}
          </li>
        ))}
      </ul>
    </section>
  );
}

function formatWhen(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone }).format(new Date(value));
}
