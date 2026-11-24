"use client";

import { useEffect } from "react";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PublicStudio } from "@/features/public-studio/public-studio";
import { StudioMissing } from "@/features/public-studio/studio-missing";
import { usePublicStudio } from "@/features/public-studio/use-public-studio";

export function PublicPortfolio({ slug, theme, branchId }: { slug: string; theme: "dark" | "light"; branchId: string }) {
  const query = usePublicStudio(slug);

  useEffect(() => {
    if (query.isLoading || query.isError) {
      return;
    }
    document.title = query.data ? `${query.data.name} | InkBase Pro` : "Studio not found | InkBase Pro";
  }, [query.data, query.isError, query.isLoading]);

  if (query.isLoading) {
    return (
      <main className="mx-auto max-w-3xl p-4">
        <LoadingState />
      </main>
    );
  }
  if (query.isError) {
    return (
      <main className="mx-auto max-w-3xl p-4">
        <ErrorState onRetry={() => void query.refetch()} />
      </main>
    );
  }
  if (!query.data) {
    return <StudioMissing />;
  }
  return (
    <main className="mx-auto max-w-3xl p-4">
      <PublicStudio view={query.data} theme={theme} branchId={branchId} />
    </main>
  );
}
