import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { BookingFlow } from "@/features/public-booking/booking-flow";

export default function PublicBookPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <BookRoute params={params} />
    </Suspense>
  );
}

async function BookRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BookingFlow slug={slug} />;
}
