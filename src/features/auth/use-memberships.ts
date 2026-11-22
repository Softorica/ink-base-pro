"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchMemberships } from "@/features/auth/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";

export function useMemberships(userId: string) {
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["memberships", userId, scenario],
    queryFn: () => fetchMemberships(userId),
    enabled: Boolean(userId),
  });
}
