"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import { giftCardSchema, loyaltyRuleSchema, promoCreditSchema, promotionSchema, walletSchema } from "@/schemas/loyalty";
import { useSessionStore } from "@/stores/session-store";
import { z } from "zod";

const viewSchema = z.object({
  rules: loyaltyRuleSchema.nullable(),
  wallets: z.array(walletSchema.extend({ clientName: z.string() })),
  cards: z.array(giftCardSchema),
  credits: z.array(promoCreditSchema),
  promotions: z.array(promotionSchema),
  liabilityMinor: z.number().int(),
});

function load() {
  return apiRequest("/loyalty").then((result) => viewSchema.parse(result.data));
}

export function LoyaltyScreen() {
  const t = useTranslations("loyalty");
  const branchId = useSessionStore((state) => state.branchId);
  const query = useQuery({ queryKey: ["loyalty", branchId], queryFn: load, enabled: Boolean(branchId) });
  const client = useQueryClient();
  const refresh = () => void client.invalidateQueries({ queryKey: ["loyalty"] });
  const save = useMutation({ mutationFn: (body: Record<string, string>) => apiRequest("/loyalty/rules", { method: "POST", body }), onSuccess: refresh });
  const redeem = useMutation({ mutationFn: (body: Record<string, string>) => apiRequest("/loyalty/redeem", { method: "POST", body }), onSuccess: refresh });
  const issue = useMutation({ mutationFn: (body: Record<string, string>) => apiRequest("/loyalty/issue", { method: "POST", body }), onSuccess: refresh });
  const [points, setPoints] = useState("");
  const [cents, setCents] = useState("");
  const [code, setCode] = useState("");
  const [amount, setAmount] = useState("");
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const view = query.data;
  const message = [save.error, redeem.error, issue.error].find((item) => item instanceof ApiError)?.message ?? "";
  const card = view.cards.find((item) => item.code.toLowerCase() === code.trim().toLowerCase());
  const credit = view.credits.find((item) => item.code.toLowerCase() === code.trim().toLowerCase());
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} />
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <p id="gift-liability" className="w-fit rounded-lg border border-border bg-card px-4 py-3 text-lg font-semibold shadow-sm">{`${t("liability")} ${formatMinor(view.liabilityMinor, "USD")}`}</p>
      <form className="grid max-w-xl gap-2" aria-label={t("rules")} onSubmit={(event) => event.preventDefault()}>
        <h2 className="font-semibold">{t("rules")}</h2>
        <Label htmlFor="earn-points">{t("earn")}</Label>
        <Input id="earn-points" value={points || String(view.rules?.pointsPerDollar ?? "")} onChange={(event) => setPoints(event.target.value)} />
        <Label htmlFor="redeem-cents">{t("redeemRate")}</Label>
        <Input id="redeem-cents" value={cents || String(view.rules?.centsPerPoint ?? "")} onChange={(event) => setCents(event.target.value)} />
        <Button type="button" onClick={() => save.mutate({ pointsPerDollar: points || String(view.rules?.pointsPerDollar ?? ""), centsPerPoint: cents || String(view.rules?.centsPerPoint ?? "") })}>{t("saveRules")}</Button>
      </form>
      <section aria-label={t("wallet")}>
        <h2 className="font-semibold">{t("wallet")}</h2>
        <ul className="mt-2 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card text-sm shadow-sm">{view.wallets.map((item) => <li key={item.id} className="px-4 py-3">{`${item.clientName} · ${item.points}`}</li>)}</ul>
      </section>
      <section aria-label={t("cards")}>
        <h2 className="font-semibold">{t("cards")}</h2>
        <ul className="mt-2 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card text-sm shadow-sm">{view.cards.map((item) => <li key={item.id} id={`card-${item.code}`} className="px-4 py-3">{`${item.code} · ${formatMinor(item.balanceMinor, "USD")}`}</li>)}</ul>
        <div className="mt-2 grid max-w-xl gap-2">
          <Label htmlFor="gift-code">{t("code")}</Label>
          <Input id="gift-code" value={code} onChange={(event) => setCode(event.target.value)} />
          <Label htmlFor="gift-amount">{t("amount")}</Label>
          <Input id="gift-amount" value={amount} onChange={(event) => setAmount(event.target.value)} />
          <div className="flex gap-2">
            <Button type="button" disabled={redeem.isPending} onClick={() => redeem.mutate({ code, amount, version: String(card?.version ?? credit?.version ?? "") })}>{t("redeem")}</Button>
            <Button type="button" variant="outline" disabled={issue.isPending} onClick={() => issue.mutate({ code, amount })}>{t("issue")}</Button>
          </div>
        </div>
      </section>
      <section aria-label={t("promotions")}>
        <h2 className="font-semibold">{t("promotions")}</h2>
        <ul className="text-sm">{view.promotions.map((item) => <li key={item.id}>{`${item.name} · ${item.kind} · ${item.expiresOn}`}</li>)}</ul>
        <ul className="text-sm">{view.credits.map((item) => <li key={item.id}>{`${item.code} · ${formatMinor(item.balanceMinor, "USD")} · ${item.expiresOn}`}</li>)}</ul>
      </section>
    </div>
  );
}
