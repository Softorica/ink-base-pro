"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { ApiError, apiRequest } from "@/lib/api/client";
import { useSessionStore } from "@/stores/session-store";
import { z } from "zod";

const viewSchema = z.object({
  legalName: z.string(),
  displayName: z.string(),
  accountId: z.string(),
  status: z.string(),
  chargesEnabled: z.boolean(),
  payoutsEnabled: z.boolean(),
  remediationUrl: z.string(),
  remediationMessage: z.string().default(""),
  queued: z.boolean(),
});

function load() {
  return apiRequest("/connect").then((result) => viewSchema.parse(result.data));
}

export function rememberConnect(client: ReturnType<typeof useQueryClient>, branchId: string | null, data: unknown) {
  client.setQueryData(["connect", branchId], viewSchema.parse(data));
}

export function ConnectScreen() {
  const t = useTranslations("connect");
  const branchId = useSessionStore((state) => state.branchId);
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["connect", branchId], queryFn: load, enabled: Boolean(branchId), refetchOnWindowFocus: false });
  const run = useMutation({
    mutationFn: (path: string) => apiRequest(path, { method: "POST", body: path.endsWith("provider") ? { action: "refresh" } : {} }).then((result) => viewSchema.parse(result.data)),
    onSuccess: (data) => client.setQueryData(["connect", branchId], data),
  });
  const disconnect = useMutation({
    mutationFn: () => apiRequest("/connect/provider", { method: "POST", body: { action: "disconnect" } }).then((result) => viewSchema.parse(result.data)),
    onSuccess: (data) => client.setQueryData(["connect", branchId], data),
  });
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const view = query.data;
  const message = [run.error, disconnect.error].find((item) => item instanceof ApiError)?.message ?? "";
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <p>{view.legalName}</p>
      <p className="text-sm text-muted-foreground">{view.displayName}</p>
      <p id="connect-status">{t(view.status as "enabled")}</p>
      {view.accountId ? <p>{view.accountId}</p> : null}
      <ul className="text-sm">
        <li>{`${t("charges")} ${view.chargesEnabled ? t("yes") : t("no")}`}</li>
        <li>{`${t("payouts")} ${view.payoutsEnabled ? t("yes") : t("no")}`}</li>
      </ul>
      {view.remediationMessage ? <p>{view.remediationMessage}</p> : null}
      {view.remediationUrl ? <Link href={view.remediationUrl}>{t("remediate")}</Link> : null}
      {view.queued ? <p>{t("queued")}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={run.isPending} onClick={() => run.mutate("/connect/request")}>{t("request")}</Button>
        <Button type="button" variant="outline" asChild><Link href="/connect/hosted">{t("start")}</Link></Button>
        <Button type="button" variant="outline" disabled={run.isPending} onClick={() => run.mutate("/connect/provider")}>{t("refresh")}</Button>
        <Button type="button" variant="outline" disabled={disconnect.isPending} onClick={() => disconnect.mutate()}>{t("disconnect")}</Button>
      </div>
    </div>
  );
}
