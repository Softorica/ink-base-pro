import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { BranchEditor } from "@/features/settings/branch-editor";

export default function BranchPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <BranchRoute params={params} />
    </Suspense>
  );
}

async function BranchRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BranchEditor id={id} />;
}
