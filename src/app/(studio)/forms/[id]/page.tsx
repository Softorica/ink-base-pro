import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { FormEditor } from "@/features/forms/form-editor";

export default function FormTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <FormTemplateRoute params={params} />
    </Suspense>
  );
}

async function FormTemplateRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FormEditor id={id} />;
}
