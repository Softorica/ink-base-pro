"use client";

import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import type { Plan } from "@/types";

export function usePlans() {
  const scenario = useMockScenarioStore((state) => state.scenario);

  return useQuery({
    queryKey: ["plans", scenario],
    queryFn: () => apiRequest<Plan[]>("/plans"),
  });
}
