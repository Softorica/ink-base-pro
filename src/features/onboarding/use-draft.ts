"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchDraft } from "@/features/onboarding/api";
import type { OnboardingDraft } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

export function useDraft() {
  const userId = useSessionStore((state) => state.userId);
  return useQuery({
    queryKey: ["onboarding", userId],
    queryFn: () => fetchDraft(userId),
    enabled: Boolean(userId),
  });
}

export function useRememberDraft() {
  const userId = useSessionStore((state) => state.userId);
  const queryClient = useQueryClient();
  return (draft: OnboardingDraft) => {
    queryClient.setQueryData<OnboardingDraft>(["onboarding", userId], draft);
  };
}
