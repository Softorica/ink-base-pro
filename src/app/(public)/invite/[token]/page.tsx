import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { InviteAccept } from "@/features/team/invite-accept";

export default function InviteTokenPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <InviteRoute params={params} />
    </Suspense>
  );
}

async function InviteRoute({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <InviteAccept token={token} />;
}
