"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSavePriceRule } from "@/features/services/use-services";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import type { ServiceDetail } from "@/schemas/catalog-view";

export function ServicePrices({ serviceId, detail }: { serviceId: string; detail: ServiceDetail }) {
  const t = useTranslations("catalog");
  const save = useSavePriceRule(serviceId);
  const [kind, setKind] = useState<"fixed" | "hourly" | "session">("fixed");
  const [amount, setAmount] = useState("");
  const message = save.error instanceof ApiError ? save.error.message : "";

  return (
    <section className="space-y-3" aria-label={t("priceRules")}>
      <h2 className="text-sm font-semibold">{t("priceRules")}</h2>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <ul className="space-y-1 text-sm">
        {detail.priceRules.map((rule) => (
          <li key={rule.id}>{`${t(rule.kind)} · ${formatMinor(rule.amountMinor, "USD")}`}</li>
        ))}
      </ul>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ kind, amount }, { onSuccess: () => setAmount("") });
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="price-kind">{t("priceKind")}</Label>
          <select id="price-kind" className="h-9 rounded-md border border-input bg-card px-2 text-sm" value={kind} onChange={(event) => setKind(event.target.value as typeof kind)}>
            <option value="fixed">{t("fixed")}</option>
            <option value="hourly">{t("hourly")}</option>
            <option value="session">{t("session")}</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="price-amount">{t("priceAmount")}</Label>
          <Input id="price-amount" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </div>
        <Button type="submit" variant="outline" disabled={save.isPending}>{t("addPriceRule")}</Button>
      </form>
      <h3 className="text-sm font-semibold">{t("priceHistory")}</h3>
      <ul className="space-y-1 text-sm text-muted-foreground">
        {detail.priceHistory.map((item) => (
          <li key={`${item.at}-${item.kind}-${item.amountMinor}`}>{`${item.actor} · ${t(item.kind)} · ${formatMinor(item.amountMinor, "USD")}`}</li>
        ))}
      </ul>
    </section>
  );
}
