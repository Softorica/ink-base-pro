import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { CheckoutScreen } from "@/features/public-booking/checkout-screen";

export default function PublicCheckoutPage({ params }: { params: Promise<{ slug: string; holdId: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <CheckoutRoute params={params} />
    </Suspense>
  );
}

async function CheckoutRoute({ params }: { params: Promise<{ slug: string; holdId: string }> }) {
  const { slug, holdId } = await params;
  return <CheckoutScreen slug={slug} holdId={holdId} />;
}
