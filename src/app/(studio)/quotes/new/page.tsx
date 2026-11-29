import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { QuoteScreen } from "@/features/quotes/quote-screen";

export default function NewQuotePage({ searchParams }: { searchParams: Promise<{ inquiry?: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <NewQuoteRoute searchParams={searchParams} />
    </Suspense>
  );
}

async function NewQuoteRoute({ searchParams }: { searchParams: Promise<{ inquiry?: string }> }) {
  const { inquiry = "" } = await searchParams;
  return <QuoteScreen id="new" inquiryId={inquiry} />;
}
