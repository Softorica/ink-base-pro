"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { HoldClock } from "@/features/public-booking/hold-clock";
import { cancelHold, payHold, verifyHold } from "@/features/public-booking/api";
import { useHold } from "@/features/public-booking/use-public-booking";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import type { CheckoutResult } from "@/schemas/public-booking";

export function CheckoutScreen({ slug, holdId }: { slug: string; holdId: string }) {
  const t = useTranslations("publicBooking");
  const query = useHold(slug, holdId);
  const [accepted, setAccepted] = useState(false);
  const [method, setMethod] = useState<"card" | "bank">("card");
  const [error, setError] = useState("");
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [busy, setBusy] = useState(false);

  if (query.isLoading) {
    return <main className="mx-auto max-w-3xl p-4"><LoadingState /></main>;
  }
  if (query.error instanceof ApiError && query.error.code === "NOT_FOUND") {
    return <main className="mx-auto max-w-3xl p-4"><h1 className="text-2xl font-semibold">{t("expired")}</h1></main>;
  }
  if (query.isError || !query.data) {
    return <main className="mx-auto max-w-3xl p-4"><ErrorState onRetry={() => void query.refetch()} /></main>;
  }

  const hold = query.data;
  const outcome = result?.outcome ?? (hold.status === "confirmed" ? "confirmed" : hold.status === "cancelled" ? "cancelled" : null);

  async function pay() {
    setError("");
    setBusy(true);
    try {
      const payMethod = method === "bank" || !hold.tenders.card ? "bank" : "card";
      const paid = await payHold(slug, { holdId, method: payMethod, acceptPolicy: accepted });
      if (paid.outcome === "redirect") {
        setVerifying(true);
        setResult(await verifyHold(slug, holdId));
      } else {
        setResult(paid);
      }
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("failed"));
    } finally {
      setBusy(false);
      setVerifying(false);
    }
  }

  async function cancel() {
    setResult(await cancelHold(slug, holdId));
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-2xl font-semibold">{hold.serviceName}</h1>
      <p className="text-sm">{hold.artistName} · {hold.branchName} · {hold.date} · {hold.time}</p>
      <aside className="sticky top-4 space-y-2 rounded-lg border border-border bg-card p-4 shadow-sm">
        <p className="nums text-sm">{t("deposit")}: {hold.depositLabel}</p>
        <p className="text-sm">{hold.policy}</p>
        {hold.feeMinor > 0 ? <p className="nums text-sm">{`Cancellation fee ${formatMinor(hold.feeMinor, "USD")}`}</p> : null}
        {hold.status === "hold" && !result ? <HoldClock expiresAt={hold.expiresAt} /> : null}
      </aside>
      {verifying ? <h2 className="text-xl font-semibold">{t("verifying")}</h2> : null}
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      {outcome === "confirmed" ? <h2 className="text-xl font-semibold">{t("confirmed")}</h2> : null}
      {outcome === "confirmed" ? <p className="text-sm">{t("reference", { code: hold.id })}</p> : null}
      {outcome === "pending" && result?.method === "bank" ? (
        <>
          <h2 className="text-xl font-semibold">{t("bankPending")}</h2>
          <p className="text-sm">{t("bankBody")}</p>
        </>
      ) : null}
      {outcome === "pending" && result?.method !== "bank" ? <h2 className="text-xl font-semibold">{t("pending")}</h2> : null}
      {outcome === "failed" ? <h2 className="text-xl font-semibold">{t("failed")}</h2> : null}
      {outcome === "cancelled" ? (
        <>
          <h2 className="text-xl font-semibold">{t("cancelled")}</h2>
          <p className="text-sm">{t("released")}</p>
        </>
      ) : null}
      {outcome === "confirmed" ? <Button type="button" variant="outline" onClick={() => void cancel()}>{t("cancel")}</Button> : null}
      {!outcome ? (
        <>
          <label className="flex items-center gap-2 text-sm" htmlFor="book-policy">
            <input id="book-policy" type="checkbox" className="size-4" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
            {t("policy")}
          </label>
          <div className="space-y-1.5">
            <Label htmlFor="book-method">{t("method")}</Label>
            <select id="book-method" className="h-9 w-full max-w-full rounded-md border border-input bg-transparent px-3 text-sm" value={hold.tenders.card || method === "bank" ? method : "bank"} onChange={(event) => setMethod(event.target.value as "card" | "bank")}>
              {hold.tenders.card ? <option value="card">{t("card")}</option> : null}
              {hold.tenders.bank ? <option value="bank">{t("bank")}</option> : null}
            </select>
          </div>
          <Button type="button" disabled={busy} onClick={() => void pay()}>{t("pay")}</Button>
        </>
      ) : null}
    </main>
  );
}
