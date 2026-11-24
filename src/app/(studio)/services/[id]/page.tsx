import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { ServiceEditor } from "@/features/services/service-editor";

export default function ServicePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ServiceRoute params={params} />
    </Suspense>
  );
}

async function ServiceRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ServiceEditor id={id} />;
}
