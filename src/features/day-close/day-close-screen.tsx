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
import { formatMinor } from "@/lib/money";
import { useSessionStore } from "@/stores/session-store";
import { z } from "zod";

const viewSchema = z.object({
  branchId: z.string(),
  day: z.string(),
  expectedMinor: z.number().int(),
  countedMinor: z.number().int(),
  reason: z.string(),
  closed: z.boolean(),
  branches: z.array(z.object({ id: z.string(), name: z.string() })),
});

function load(branchId: string, day: string) {
  const params = new URLSearchParams();
  if (branchId) params.set("branch", branchId);
  if (day) params.set("day", day);
  return apiRequest(`/day-close?${params.toString()}`).then((result) => viewSchema.parse(result.data));
}

export function DayCloseScreen() {
  const t = useTranslations("dayClose");
  const scope = useSessionStore((state) => state.branchId);
  const [branchId, setBranchId] = useState("");
  const [day, setDay] = useState(new Date().toISOString().slice(0, 10));
  const query = useQuery({ queryKey: ["day-close", scope, branchId, day], queryFn: () => load(branchId, day), enabled: Boolean(scope) });
  const client = useQueryClient();
  const close = useMutation({
    mutationFn: (input: { counted: string; reason: string }) => apiRequest("/day-close", { method: "POST", body: { ...input, branchId: query.data?.branchId, day } }).then((result) => viewSchema.parse(result.data)),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["day-close"] }),
  });
  const [counted, setCounted] = useState("");
  const [reason, setReason] = useState("");
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const view = query.data;
  const locked = view.closed;
  const message = close.error instanceof ApiError ? close.error.message : "";
  const difference = (counted ? Math.round(Number(counted) * 100) : view.countedMinor) - view.expectedMinor;
  return (
    <form className="mx-auto max-w-xl space-y-3" onSubmit={(event) => event.preventDefault()}>
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      {locked ? <p>{t("closed")}</p> : null}
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <div className="space-y-1.5">
        <Label htmlFor="close-branch">{t("branch")}</Label>
        <select id="close-branch" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={view.branchId} disabled={locked} onChange={(event) => setBranchId(event.target.value)}>
          {view.branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="close-day">{t("day")}</Label>
        <Input id="close-day" type="date" value={day} disabled={locked} onChange={(event) => setDay(event.target.value)} />
      </div>
      <p id="expected-cash">{`${t("expected")} ${formatMinor(view.expectedMinor, "USD")}`}</p>
      <div className="space-y-1.5">
        <Label htmlFor="counted-cash">{t("counted")}</Label>
        <Input id="counted-cash" inputMode="decimal" value={locked ? (view.countedMinor / 100).toFixed(2) : counted} disabled={locked} onChange={(event) => setCounted(event.target.value)} />
      </div>
      <p>{`${t("difference")} ${formatMinor(Number.isFinite(difference) ? difference : 0, "USD")}`}</p>
      <div className="space-y-1.5">
        <Label htmlFor="close-reason">{t("reason")}</Label>
        <Input id="close-reason" value={locked ? view.reason : reason} disabled={locked} onChange={(event) => setReason(event.target.value)} />
      </div>
      <Button type="button" disabled={locked || close.isPending} onClick={() => close.mutate({ counted: counted || "0.00", reason })}>{t("close")}</Button>
    </form>
  );
}
