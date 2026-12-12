"use client";

import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { ApiError } from "@/lib/api/client";

import { useClientCare } from "./use-aftercare";

export function ClientCare({ clientId }: { clientId: string }) {
  const t = useTranslations("clients");
  const care = useTranslations("portal");
  const query = useClientCare(clientId);
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  if (query.data.records.length === 0) {
    return <EmptyState title={t("aftercare")} description={t("noCare")} />;
  }
  return (
    <div className="space-y-4">
      {query.data.records.map((record) => (
        <article key={record.id} className="space-y-2">
          <h2 className="text-sm font-semibold">{record.planName}</h2>
          <p className="text-sm">{record.guidance}</p>
          <ul className="text-sm">
            {record.followUps.map((item) => (
              <li key={`${record.id}-${item.offset}`}>{`${care("due")} ${item.dueOn} · ${item.done ? care("done") : care("followUps")}`}</li>
            ))}
          </ul>
          <ul className="text-sm">
            {record.journal.map((item) => <li key={item.id}>{item.body}</li>)}
          </ul>
          <ul className="text-sm text-muted-foreground">
            {record.photos.map((item) => <li key={item.id}>{`${item.name} · ${item.size}`}</li>)}
          </ul>
        </article>
      ))}
      <section className="space-y-1">
        <h2 className="text-sm font-semibold">{t("requests")}</h2>
        {query.data.requests.map((item) => <p key={item.id} className="text-sm">{item.description}</p>)}
      </section>
    </div>
  );
}
