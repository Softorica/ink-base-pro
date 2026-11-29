import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { PublicSign } from "@/features/forms/public-sign";

export default function SignFormPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <SignRoute params={params} />
    </Suspense>
  );
}

async function SignRoute({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <PublicSign token={token} />;
}
