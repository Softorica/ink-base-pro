import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { PortalReceipt } from "@/features/portal/payments-screen";

export default function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ReceiptRoute params={params} />
    </Suspense>
  );
}

async function ReceiptRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PortalReceipt id={id} />;
}
