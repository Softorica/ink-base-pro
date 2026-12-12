import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { PaymentDetail } from "@/features/payments/payment-detail";

export default function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <PaymentRoute params={params} />
    </Suspense>
  );
}

async function PaymentRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PaymentDetail id={id} />;
}
