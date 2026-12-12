import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { ItemEditor } from "@/features/inventory/item-editor";

export default function InventoryItemPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ItemRoute params={params} />
    </Suspense>
  );
}

async function ItemRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ItemEditor id={id} />;
}
