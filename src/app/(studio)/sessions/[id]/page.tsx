import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { SessionScreen } from "@/features/sessions/session-screen";

export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <SessionRoute params={params} />
    </Suspense>
  );
}

async function SessionRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SessionScreen id={id} />;
}
