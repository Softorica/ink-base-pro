import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { PortalForm } from "@/features/portal/form-screen";

export default function PortalFormPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <FormRoute params={params} />
    </Suspense>
  );
}

async function FormRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PortalForm id={id} />;
}
