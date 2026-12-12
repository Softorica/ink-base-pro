"use client";

import { useRouter } from "next/navigation";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { InvoiceEditor } from "@/features/invoices/invoice-editor";
import { InvoiceLocked } from "@/features/invoices/invoice-locked";
import { useInvoice, useInvoicePrefill, useSaveInvoice } from "@/features/invoices/use-invoices";
import { ApiError } from "@/lib/api/client";
import type { InvoiceView } from "@/schemas/invoices";

export function InvoiceScreen({
  id,
  bookingId = "",
  sessionId = "",
  quoteId = "",
}: {
  id: string;
  bookingId?: string;
  sessionId?: string;
  quoteId?: string;
}) {
  const existing = useInvoice(id);
  const prefill = useInvoicePrefill({ booking: bookingId, session: sessionId, quote: quoteId }, true);
  const query = id === "new" ? prefill : existing;
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && (query.error.code === "FORBIDDEN" || query.error.code === "NOT_FOUND")) {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const invoice = "draft" in query.data ? query.data.draft : query.data;
  if (invoice.displayStatus === "draft" && prefill.isPending) {
    return <LoadingState />;
  }
  const clients = prefill.data?.clients ?? [];
  const taxes = prefill.data?.taxes ?? [];
  if (invoice.displayStatus !== "draft") {
    return <InvoiceLocked invoice={invoice} />;
  }
  return <DraftScreen id={id} invoice={invoice} clients={clients} taxes={taxes} />;
}

function DraftScreen({
  id,
  invoice,
  clients,
  taxes,
}: {
  id: string;
  invoice: InvoiceView;
  clients: Array<{ id: string; name: string }>;
  taxes: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const save = useSaveInvoice(id === "new" ? "" : id);
  const message = save.error instanceof ApiError ? save.error.message : "";
  return (
    <InvoiceEditor
      invoice={invoice}
      clients={clients}
      taxes={taxes}
      pending={save.isPending}
      message={message}
      onSubmit={(input, issue) => {
        save.mutate({ ...input, issue }, {
          onSuccess: (saved) => router.push(`/invoices/${saved.id}`),
        });
      }}
    />
  );
}
