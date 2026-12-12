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
import { fetchItem, postItem } from "@/features/inventory/api";
import { ApiError } from "@/lib/api/client";
import { useSessionStore } from "@/stores/session-store";

export function ItemEditor({ id }: { id: string }) {
  const t = useTranslations("inventory");
  const branchId = useSessionStore((state) => state.branchId);
  const query = useQuery({ queryKey: ["inventory-item", id, branchId], queryFn: () => fetchItem(id), enabled: Boolean(branchId) });
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: (input: { action: string; body: Record<string, string> }) => postItem(id, input.action, input.body),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["inventory-item", id] }),
  });
  const [lotId, setLotId] = useState("");
  const [units, setUnits] = useState("");
  const [reason, setReason] = useState("");
  const [branch, setBranch] = useState("");
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const item = query.data;
  const selected = lotId || item.lots[0]?.id || "";
  const message = save.error instanceof ApiError ? save.error.message : "";
  function run(action: string) {
    save.mutate({ action, body: { units, reason, lotId: selected, branchId: branch || item.branches.find((row) => row.id !== item.branchId)?.id || "" } });
  }
  return (
    <form className="mx-auto max-w-xl space-y-3" onSubmit={(event) => event.preventDefault()}>
      <h1 className="text-xl font-semibold">{t("editor")}</h1>
      <p>{`${item.sku} · ${item.name}`}</p>
      <p id="on-hand">{`${t("onHand")} ${item.units}`}</p>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <Label htmlFor="stock-units">{t("units")}</Label>
      <Input id="stock-units" value={units} onChange={(event) => setUnits(event.target.value)} />
      <Label htmlFor="stock-reason">{t("reason")}</Label>
      <Input id="stock-reason" value={reason} onChange={(event) => setReason(event.target.value)} />
      <Label htmlFor="stock-lot">{t("lot")}</Label>
      <select id="stock-lot" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={selected} onChange={(event) => setLotId(event.target.value)}>
        {item.lots.map((lot) => <option key={lot.id} value={lot.id}>{`${lot.code} · ${lot.expiresOn} · ${lot.units}`}</option>)}
      </select>
      <Label htmlFor="stock-branch">{t("branch")}</Label>
      <select id="stock-branch" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={branch} onChange={(event) => setBranch(event.target.value)}>
        {item.branches.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
      </select>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={save.isPending} onClick={() => run("receive")}>{t("receive")}</Button>
        <Button type="button" variant="outline" disabled={save.isPending} onClick={() => run("consume")}>{t("consume")}</Button>
        <Button type="button" variant="outline" disabled={save.isPending} onClick={() => run("transfer")}>{t("transfer")}</Button>
        <Button type="button" variant="outline" disabled={save.isPending} onClick={() => run("adjust")}>{t("adjust")}</Button>
      </div>
      <ul id="movements" className="text-sm">
        {item.movements.map((row) => <li key={row.id}>{`${t(row.kind)} · ${row.units} · ${row.actorName} · ${row.reason}`}</li>)}
      </ul>
    </form>
  );
}
