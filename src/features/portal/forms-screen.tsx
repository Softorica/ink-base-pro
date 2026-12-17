"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable } from "@/components/shared/record-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { ApiError } from "@/lib/api/client";

import { usePortalQuery } from "./api";

type Row = { id: string; templateName: string; status: "pending" | "signed" | "outdated"; versionNumber: number };

export function PortalForms() {
  const t = useTranslations("portal");
  const consent = useTranslations("consent");
  const query = usePortalQuery<{ forms: Row[] }>(["forms"], "/portal/forms");
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return (
    <div className="space-y-4">
      <PageHeader title={t("forms")} />
      {query.data.forms.length === 0 ? <EmptyState title={t("forms")} description={t("noForms")} /> : (
        <RecordTable headers={[t("forms")]} template="grid-cols-1">
          {query.data.forms.map((item) => (
            <li key={item.id} className="px-4 py-3">
              <Link href={`/portal/forms/${item.id}`} className="text-sm font-medium underline-offset-4 hover:underline">{item.templateName}</Link>
              <span className="text-sm text-muted-foreground">{` · ${consent(item.status)} · ${consent("version", { number: item.versionNumber })}`}</span>
            </li>
          ))}
        </RecordTable>
      )}
    </div>
  );
}
