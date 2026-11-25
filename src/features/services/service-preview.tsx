"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useEligibility } from "@/features/services/use-services";
import { formatMinor } from "@/lib/money";
import { parseMoneyInput } from "@/lib/money-input";
import type { CatalogDraft } from "@/schemas/catalog";

export function ServicePreview({ serviceId, value, publicPath }: { serviceId: string; value: CatalogDraft; publicPath: string }) {
  const t = useTranslations("profile");
  const catalog = useTranslations("catalog");
  const eligibility = useEligibility(serviceId);
  const [copied, setCopied] = useState(false);
  const price = parseMoneyInput(value.priceText || "0");
  const artists = [...new Set((eligibility.data?.cells ?? []).filter((cell) => cell.eligible).map((cell) => cell.artistName))];

  async function copy() {
    if (!publicPath) {
      return;
    }
    await navigator.clipboard.writeText(`${window.location.origin}${publicPath}`);
    setCopied(true);
  }

  return (
    <section aria-label={t("preview")} className="space-y-2 rounded-md border border-border p-3">
      <h2 className="text-sm font-semibold">{t("preview")}</h2>
      <article className="space-y-2 rounded-md bg-muted/40 p-3">
        <p className="text-lg font-semibold">{value.name || t("untitled")}</p>
        {value.description ? <p className="text-sm text-muted-foreground">{value.description}</p> : null}
        <p className="text-sm">
          {price === null ? value.priceText : formatMinor(price, "USD")} · {value.durationText || "0"} {t("minutes")}
        </p>
        <p className="text-sm">{artists.length > 0 ? artists.join(", ") : t("noArtist")}</p>
        <div className="flex flex-wrap gap-2">
          <Link href={publicPath || "/public/studios"} className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground">
            {t("bookNow")}
          </Link>
          <Button type="button" variant="outline" disabled={!publicPath} onClick={() => void copy()}>{catalog("copyLink")}</Button>
        </div>
        {copied ? <p className="text-sm">{catalog("copied")}</p> : null}
      </article>
    </section>
  );
}
