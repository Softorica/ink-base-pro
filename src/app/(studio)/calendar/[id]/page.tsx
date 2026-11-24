import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { BookingDetailScreen } from "@/features/bookings/booking-detail";

export default function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <BookingRoute params={params} />
    </Suspense>
  );
}

async function BookingRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingDetailScreen id={id} />;
}
