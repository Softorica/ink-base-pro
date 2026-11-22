"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { ErrorState } from "@/components/shared/error-state";
import { useMemberships } from "@/features/auth/use-memberships";
import { useDraft } from "@/features/onboarding/use-draft";
import { homeFor } from "@/lib/home";
import { useSessionStore } from "@/stores/session-store";

export function OnboardingResume() {
  const router = useRouter();
  const userId = useSessionStore((state) => state.userId);
  const role = useSessionStore((state) => state.role);
  const draft = useDraft();
  const memberships = useMemberships(userId);

  useEffect(() => {
    if (!draft.data || memberships.isPending) {
      return;
    }
    const hasStudio = (memberships.data?.length ?? 0) > 0;
    router.replace(hasStudio ? homeFor(role) : `/onboarding/${draft.data.step}`);
  }, [draft.data, memberships.data, memberships.isPending, role, router]);

  if (draft.isError || memberships.isError) {
    return <ErrorState onRetry={() => void draft.refetch()} />;
  }
  return <LoadingState />;
}
