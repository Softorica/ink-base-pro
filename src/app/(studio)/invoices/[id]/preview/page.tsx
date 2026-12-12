import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { InvoicePreview } from "@/features/invoices/invoice-preview";

export default function InvoicePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <PreviewRoute params={params} />
    </Suspense>
  );
}

async function PreviewRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InvoicePreview id={id} />;
}
