"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchProfile, saveProfile } from "@/features/profile/api";
import type { ProfileInput } from "@/schemas/onboarding";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useProfile() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["profile", branchId, scenario],
    queryFn: () => fetchProfile(),
    enabled: Boolean(branchId),
  });
}

export function useSaveProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ProfileInput) => saveProfile(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["profile"] }),
  });
}
