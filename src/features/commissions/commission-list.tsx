"use client";

import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable } from "@/components/shared/record-table";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { approveStatement, fetchCommissions, markStatementPaid } from "@/features/commissions/api";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSessionStore } from "@/stores/session-store";

export function CommissionList() {
  const t = useTranslations("commissions");
  const branchId = useSessionStore((state) => state.branchId);
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["commissions", branchId], queryFn: fetchCommissions, enabled: Boolean(branchId) });
  const refresh = () => void client.invalidateQueries({ queryKey: ["commissions"] });
  const approve = useMutation({ mutationFn: approveStatement, onSuccess: refresh });
  const paid = useMutation({ mutationFn: markStatementPaid, onSuccess: refresh });
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const message = [approve.error, paid.error].find((item) => item instanceof ApiError)?.message ?? "";
  return (
    <div className="space-y-4">
      <PageHeader title={t("title")} />
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <RecordTable headers={[t("title"), t("base"), t("commission"), t("open")]} template="md:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]">
        {query.data.statements.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
            <span>{item.artistName}</span>
            <span>{item.period}</span>
            <span className="nums text-right">{`${t("base")} ${formatMinor(item.baseMinor, "USD")}`}</span>
            <span className="nums text-right">{`${t("commission")} ${formatMinor(item.commissionMinor, "USD")}`}</span>
            <span>{item.status === "approved" ? t("approved") : t("open")}</span>
            {item.paidOn ? <span>{`${t("paid")} ${item.paidOn}`}</span> : null}
            {query.data.canApprove && item.status === "open" ? <Button type="button" disabled={approve.isPending} onClick={() => approve.mutate(item.id)}>{t("approve")}</Button> : null}
            {query.data.canApprove && item.status === "approved" && !item.paidOn ? <Button type="button" variant="outline" disabled={paid.isPending} onClick={() => paid.mutate(item.id)}>{t("markPaid")}</Button> : null}
          </li>
        ))}
      </RecordTable>
    </div>
  );
}
