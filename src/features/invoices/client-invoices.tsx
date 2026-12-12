"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { useInvoices } from "@/features/invoices/use-invoices";
import { ApiError } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";

export function ClientInvoices({ clientId }: { clientId: string }) {
  const t = useTranslations("invoices");
  const query = useInvoices(clientId);
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  if (query.data.invoices.length === 0) {
    return <EmptyState title={t("title")} description={t("emptyBody")} />;
  }
  return (
    <ul className="space-y-2">
      {query.data.invoices.map((invoice) => (
        <li key={invoice.id}>
          <Link href={`/invoices/${invoice.id}`} className="block rounded-md border border-border px-3 py-2 text-sm">
            {`${invoice.number || t("draft")} · ${t(invoice.displayStatus)} · ${formatMinor(invoice.dueMinor, invoice.currency)}`}
          </Link>
        </li>
      ))}
    </ul>
  );
}
