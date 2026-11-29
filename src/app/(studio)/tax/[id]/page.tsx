import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { TaxDetail } from "@/features/tax/tax-detail";

export default function TaxDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <TaxRoute params={params} />
    </Suspense>
  );
}

async function TaxRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TaxDetail id={id} />;
}
