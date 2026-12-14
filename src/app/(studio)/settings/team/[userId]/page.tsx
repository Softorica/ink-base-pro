import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { ArtistScreen } from "@/features/team/artist-screen";

export default function ArtistPage({ params }: { params: Promise<{ userId: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ArtistRoute params={params} />
    </Suspense>
  );
}

async function ArtistRoute({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  return <ArtistScreen userId={userId} />;
}
