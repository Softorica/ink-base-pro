import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { BookingScreen } from "@/features/portal/booking-screen";

export default function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <BookingRoute params={params} />
    </Suspense>
  );
}

async function BookingRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingScreen id={id} />;
}
