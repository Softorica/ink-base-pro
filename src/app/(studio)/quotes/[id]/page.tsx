import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { QuoteScreen } from "@/features/quotes/quote-screen";

export default function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <QuoteRoute params={params} />
    </Suspense>
  );
}

async function QuoteRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuoteScreen id={id} />;
}
