import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { HostedScreen } from "@/features/connect/hosted-screen";

export default function HostedPage({ searchParams }: { searchParams: Promise<{ remediate?: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <HostedRoute searchParams={searchParams} />
    </Suspense>
  );
}

async function HostedRoute({ searchParams }: { searchParams: Promise<{ remediate?: string }> }) {
  const params = await searchParams;
  return <HostedScreen remediate={params.remediate === "1"} />;
}
