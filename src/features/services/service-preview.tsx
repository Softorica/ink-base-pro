"use client";

import { useTranslations } from "next-intl";

import { formatMinor } from "@/lib/money";
import { parseMoneyInput } from "@/lib/money-input";
import type { CatalogDraft } from "@/schemas/catalog";
import { useEligibility } from "@/features/services/use-services";

export function ServicePreview({ serviceId, value }: { serviceId: string; value: CatalogDraft }) {
  const t = useTranslations("profile");
  const eligibility = useEligibility(serviceId);
  const price = parseMoneyInput(value.priceText || "0");
  const artists = (eligibility.data?.cells ?? []).filter((cell) => cell.eligible).map((cell) => cell.artistName);
  const uniqueArtists = [...new Set(artists)];

  return (
    <section aria-label={t("preview")} className="space-y-2 rounded-md border border-border p-3">
      <h2 className="text-sm font-semibold">{t("preview")}</h2>
      <article className="rounded-md bg-muted/40 p-3">
        <p className="text-lg font-semibold">{value.name || t("untitled")}</p>
        {value.description ? <p className="mt-1 text-sm text-muted-foreground">{value.description}</p> : null}
        <p className="mt-2 text-sm">
          {price === null ? value.priceText : formatMinor(price, "USD")} · {value.durationText || "0"} {t("minutes")}
        </p>
        <p className="mt-1 text-sm">{uniqueArtists.length > 0 ? uniqueArtists.join(", ") : t("noArtist")}</p>
        <p className="mt-3 rounded-md bg-card px-3 py-2 text-sm">{t("bookNow")}</p>
      </article>
    </section>
  );
}
