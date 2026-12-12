"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api/client";
import { paymentSettingsSchema } from "@/schemas/connect";
import { useSessionStore } from "@/stores/session-store";

function load() {
  return apiRequest("/connect/settings").then((result) => paymentSettingsSchema.parse(result.data));
}

export function PaymentSettingsScreen() {
  const t = useTranslations("paymentSettings");
  const branchId = useSessionStore((state) => state.branchId);
  const query = useQuery({ queryKey: ["payment-settings", branchId], queryFn: load, enabled: Boolean(branchId) });
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  return <SettingsForm key={query.data.id} initial={query.data} />;
}

function SettingsForm({ initial }: { initial: { cash: boolean; bank: boolean; card: boolean; bankInstructions: string } }) {
  const t = useTranslations("paymentSettings");
  const client = useQueryClient();
  const [cash, setCash] = useState(initial.cash);
  const [bank, setBank] = useState(initial.bank);
  const [card, setCard] = useState(initial.card);
  const [bankInstructions, setBankInstructions] = useState(initial.bankInstructions);
  const save = useMutation({
    mutationFn: () => apiRequest("/connect/settings", { method: "POST", body: { cash, bank, card, bankInstructions } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["payment-settings"] }),
  });
  const message = save.error instanceof ApiError ? save.error.message : "";
  return (
    <form className="mx-auto max-w-xl space-y-3" onSubmit={(event) => event.preventDefault()}>
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {save.isSuccess ? <p className="text-sm">{t("saved")}</p> : null}
      <Toggle id="tender-cash" label={t("cash")} checked={cash} onChange={setCash} />
      <Toggle id="tender-bank" label={t("bank")} checked={bank} onChange={setBank} />
      <Toggle id="tender-card" label={t("card")} checked={card} onChange={setCard} />
      <div className="space-y-1.5">
        <Label htmlFor="bank-instructions">{t("instructions")}</Label>
        <Input id="bank-instructions" value={bankInstructions} onChange={(event) => setBankInstructions(event.target.value)} />
      </div>
      <Button type="button" disabled={save.isPending} onClick={() => save.mutate()}>{t("save")}</Button>
    </form>
  );
}

function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm" htmlFor={id}>
      <input id={id} type="checkbox" className="size-4" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
