import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { SessionGuard } from "@/components/layout/session-guard";
import { LoadingState } from "@/components/shared/loading-state";
import { WorkspacePicker } from "@/features/auth/workspace-picker";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("workspacesMetaTitle"), description: t("workspacesMetaDescription") };
}

export default function WorkspacesPage() {
  return (
    <SessionGuard mode="chooser">
      <Suspense fallback={<LoadingState />}>
        <WorkspacePicker />
      </Suspense>
    </SessionGuard>
  );
}
