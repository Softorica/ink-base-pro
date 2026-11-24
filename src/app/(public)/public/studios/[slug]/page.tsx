import type { Metadata } from "next";
import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { PublicPortfolio } from "@/features/public-studio/public-page";
import { organizations } from "@/mocks/organizations";
import { profiles } from "@/mocks/profiles";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ theme?: string; branch?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = profiles.find((item) => item.slug === slug && item.published);
  const organization = profile ? organizations.find((item) => item.id === profile.organizationId) : undefined;
  if (!profile || !organization) {
    return { title: "Studio not found", robots: { index: false, follow: false } };
  }
  return {
    title: organization.displayName,
    description: profile.bio,
    robots: { index: true, follow: true },
    openGraph: { title: organization.displayName, description: profile.bio },
    alternates: { canonical: `/public/studios/${slug}` },
  };
}

export default function PublicStudioPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<LoadingState />}>
      <StudioRoute params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function StudioRoute({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  return <PublicPortfolio slug={slug} theme={query.theme === "light" ? "light" : "dark"} branchId={query.branch ?? ""} />;
}

