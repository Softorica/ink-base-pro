"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import { useSessionStore } from "@/stores/session-store";
import { z } from "zod";

const viewSchema = z.object({
  planId: z.string(),
  planName: z.string(),
  status: z.string(),
  checkoutResult: z.string(),
  pendingPlanId: z.string(),
  renewalOn: z.string(),
  branchesUsed: z.number(),
  seatsUsed: z.number(),
  branchQuota: z.number(),
  seatQuota: z.number(),
  dunning: z.boolean(),
  invoices: z.array(z.object({ id: z.string(), number: z.string(), amountMinor: z.number(), status: z.string(), issuedOn: z.string() })),
  plans: z.array(z.object({ id: z.string(), name: z.string(), monthlyPriceCents: z.number() })),
});

function load() {
  return apiRequest("/subscription").then((result) => viewSchema.parse(result.data));
}

export function SubscriptionScreen() {
  const t = useTranslations("subscription");
  const branchId = useSessionStore((state) => state.branchId);
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["subscription", branchId], queryFn: load, enabled: Boolean(branchId), refetchOnWindowFocus: false });
  const change = useMutation({
    mutationFn: (body: { planId: string; challenge: boolean }) => apiRequest("/subscription/change", { method: "POST", body }).then((result) => viewSchema.parse(result.data)),
    onSuccess: (data) => client.setQueryData(["subscription", branchId], data),
  });
  const activate = useMutation({
    mutationFn: () => apiRequest("/subscription/activate", { method: "POST", body: {} }).then((result) => viewSchema.parse(result.data)),
    onSuccess: (data) => client.setQueryData(["subscription", branchId], data),
  });
  const [planId, setPlanId] = useState("");
  const [challenge, setChallenge] = useState(false);
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const view = query.data;
  const message = [change.error, activate.error].find((item) => item instanceof ApiError)?.message ?? "";
  const waiting = view.checkoutResult === "success" && Boolean(view.pendingPlanId);
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      {view.dunning ? <p role="alert">{t("dunning")}</p> : null}
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <p id="current-plan">{view.planName}</p>
      <p>{`${t("renewal")} ${view.renewalOn}`}</p>
      <p>{`${t("branches")} ${view.branchesUsed} / ${view.branchQuota}`}</p>
      <p>{`${t("seats")} ${view.seatsUsed} / ${view.seatQuota}`}</p>
      {view.checkoutResult === "pending" ? <p>{t("pending")}</p> : null}
      {waiting ? <p>{t("waiting")}</p> : null}
      {waiting ? <Button type="button" disabled={activate.isPending} onClick={() => activate.mutate()}>{t("activate")}</Button> : null}
      <form className="space-y-2" onSubmit={(event) => event.preventDefault()}>
        <Label htmlFor="plan-choice">{t("change")}</Label>
        <select id="plan-choice" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={planId || view.planId} onChange={(event) => setPlanId(event.target.value)}>
          {view.plans.map((plan) => <option key={plan.id} value={plan.id}>{`${plan.name} · ${formatMinor(plan.monthlyPriceCents, "USD")}`}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm" htmlFor="card-challenge">
          <input id="card-challenge" type="checkbox" className="size-4" checked={challenge} onChange={(event) => setChallenge(event.target.checked)} />
          {t("challenge")}
        </label>
        <Button type="button" disabled={change.isPending} onClick={() => change.mutate({ planId: planId || view.planId, challenge })}>{t("change")}</Button>
      </form>
      <Link href="/subscription/portal" className="text-sm text-primary">{t("portal")}</Link>
      <section aria-label={t("history")}>
        <h2 className="font-semibold">{t("history")}</h2>
        <ul className="text-sm">{view.invoices.map((item) => <li key={item.id}>{`${item.number} · ${formatMinor(item.amountMinor, "USD")} · ${item.status} · ${item.issuedOn}`}</li>)}</ul>
      </section>
    </div>
  );
}
