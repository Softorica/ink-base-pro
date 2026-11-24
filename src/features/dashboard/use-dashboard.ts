"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { fetchDashboard } from "@/features/dashboard/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useDashboard(date: string) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["dashboard", branchId, date, scenario],
    queryFn: () => fetchDashboard(branchId, date),
    enabled: Boolean(branchId && date),
    placeholderData: keepPreviousData,
  });
}
