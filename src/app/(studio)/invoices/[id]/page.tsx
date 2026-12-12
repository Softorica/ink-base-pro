import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { InvoiceScreen } from "@/features/invoices/invoice-screen";

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <InvoiceRoute params={params} />
    </Suspense>
  );
}

async function InvoiceRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InvoiceScreen id={id} />;
}
