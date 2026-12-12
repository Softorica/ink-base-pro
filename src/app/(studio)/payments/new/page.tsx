import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { PaymentForm } from "@/features/payments/payment-form";

export default function NewPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ invoice?: string; booking?: string }>;
}) {
  return (
    <Suspense fallback={<LoadingState />}>
      <NewPaymentRoute searchParams={searchParams} />
    </Suspense>
  );
}

async function NewPaymentRoute({
  searchParams,
}: {
  searchParams: Promise<{ invoice?: string; booking?: string }>;
}) {
  const params = await searchParams;
  return <PaymentForm invoiceId={params.invoice ?? ""} bookingId={params.booking ?? ""} />;
}
