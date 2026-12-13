import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { TenantDetail } from "@/features/admin/tenant-detail";

export default function AdminTenantPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <TenantRoute params={params} />
    </Suspense>
  );
}

async function TenantRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TenantDetail id={id} />;
}
