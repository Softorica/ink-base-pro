"use client";

import type { ReactNode } from "react";

import { StepStatus } from "@/features/onboarding/step-status";
import { useDraft } from "@/features/onboarding/use-draft";
import type { OnboardingDraft } from "@/schemas/onboarding";

export function DraftGate({
  children,
  pending = false,
  error = null,
  onRetry,
}: {
  children: (draft: OnboardingDraft) => ReactNode;
  pending?: boolean;
  error?: unknown;
  onRetry?: () => void;
}) {
  const draft = useDraft();
  const retry = onRetry ?? (() => void draft.refetch());
  if (draft.isPending || pending) {
    return <StepStatus pending error={null} onRetry={retry} />;
  }
  if (draft.isError || error || !draft.data) {
    return <StepStatus pending={false} error={draft.error ?? error} onRetry={retry} />;
  }
  return children(draft.data);
}
