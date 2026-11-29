import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { InquiryForm } from "@/features/inquiries/inquiry-form";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ source?: string }>;
};

export default function InquirePage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<LoadingState />}>
      <InquireRoute params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function InquireRoute({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const source = query.source?.trim() || "public form";
  return <InquiryForm slug={slug} source={source} />;
}
