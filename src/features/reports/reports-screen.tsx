"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { apiRequest } from "@/lib/api/client";

const schema = z.object({ enabled: z.boolean() });

export function ReportsScreen() {
  const t = useTranslations("ops");
  const query = useQuery({ queryKey: ["flags", "reports-export"], queryFn: () => apiRequest("/flags/reports-export").then((result) => schema.parse(result.data)) });
  if (query.isPending) return <LoadingState />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">{t("reports")}</h1>
      {query.data.enabled ? <button type="button" className="rounded-md border border-border px-3 py-1">{t("export")}</button> : <p>{t("exportHidden")}</p>}
    </div>
  );
}
