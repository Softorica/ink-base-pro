"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { useProjectList } from "@/features/projects/use-projects";

export function ClientProjects({ clientId }: { clientId: string }) {
  const t = useTranslations("projects");
  const query = useProjectList({ search: "", status: "", artist: "", clientId });
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  if (query.data.projects.length === 0) {
    return <EmptyState title={t("title")} description={t("emptyClient")} />;
  }
  return (
    <ul className="space-y-2">
      {query.data.projects.map((item) => (
        <li key={item.id}>
          <Link href={`/projects/${item.id}`} className="text-sm font-medium underline-offset-4 hover:underline">{item.style} · {item.placement}</Link>
        </li>
      ))}
    </ul>
  );
}
