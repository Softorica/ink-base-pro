import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { ProjectScreen } from "@/features/portal/projects-screen";

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ProjectRoute params={params} />
    </Suspense>
  );
}

async function ProjectRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectScreen id={id} />;
}
