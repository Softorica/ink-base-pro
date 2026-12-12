import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { PaymentsScreen } from "@/features/portal/payments-screen";

export default function PaymentsPage({ searchParams }: { searchParams: Promise<{ booking?: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <PaymentsRoute searchParams={searchParams} />
    </Suspense>
  );
}

async function PaymentsRoute({ searchParams }: { searchParams: Promise<{ booking?: string }> }) {
  const params = await searchParams;
  return <PaymentsScreen bookingId={params.booking ?? ""} />;
}
