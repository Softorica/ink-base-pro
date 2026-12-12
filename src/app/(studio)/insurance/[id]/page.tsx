import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { InsuranceScreen } from "@/features/insurance/insurance-screen";

export default function PolicyPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <PolicyRoute params={params} />
    </Suspense>
  );
}

async function PolicyRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InsuranceScreen policyId={id} />;
}
