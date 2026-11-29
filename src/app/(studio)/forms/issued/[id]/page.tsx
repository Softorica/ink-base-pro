import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { FormViewer } from "@/features/forms/form-viewer";

export default function IssuedFormPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <IssuedRoute params={params} />
    </Suspense>
  );
}

async function IssuedRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FormViewer id={id} />;
}
