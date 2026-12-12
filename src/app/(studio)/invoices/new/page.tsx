import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { InvoiceScreen } from "@/features/invoices/invoice-screen";

export default function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ booking?: string; session?: string; quote?: string }>;
}) {
  return (
    <Suspense fallback={<LoadingState />}>
      <NewInvoiceRoute searchParams={searchParams} />
    </Suspense>
  );
}

async function NewInvoiceRoute({
  searchParams,
}: {
  searchParams: Promise<{ booking?: string; session?: string; quote?: string }>;
}) {
  const params = await searchParams;
  return <InvoiceScreen id="new" bookingId={params.booking ?? ""} sessionId={params.session ?? ""} quoteId={params.quote ?? ""} />;
}
