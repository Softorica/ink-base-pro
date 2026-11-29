"use client";

import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { IssuedRows } from "@/features/forms/form-list";
import { useFormList } from "@/features/forms/use-forms";

export function ClientForms({ clientId }: { clientId: string }) {
  const t = useTranslations("consent");
  const query = useFormList(clientId);
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  if (query.data.issued.length === 0) {
    return <EmptyState title={t("title")} description={t("emptyClient")} />;
  }
  return <IssuedRows rows={query.data.issued} />;
}
