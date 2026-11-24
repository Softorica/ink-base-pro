"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchPublicStudio } from "@/features/public-studio/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";

export function usePublicStudio(slug: string) {
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["public-studio", slug, scenario],
    queryFn: () => fetchPublicStudio(slug),
  });
}
