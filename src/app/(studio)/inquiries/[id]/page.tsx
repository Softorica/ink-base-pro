import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { InquiryDetailScreen } from "@/features/inquiries/inquiry-detail";

export default function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <InquiryRoute params={params} />
    </Suspense>
  );
}

async function InquiryRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InquiryDetailScreen id={id} />;
}
