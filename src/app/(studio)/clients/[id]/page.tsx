import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { ClientProfileScreen } from "@/features/clients/client-profile";

export default function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ClientRoute params={params} />
    </Suspense>
  );
}

async function ClientRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClientProfileScreen id={id} />;
}
