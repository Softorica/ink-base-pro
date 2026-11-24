"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { createHold, fetchAvailability, fetchHold, type HoldInput } from "@/features/public-booking/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";

export function useAvailability(slug: string, query: { serviceId: string; artistId: string; branchId: string; date: string }) {
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["public-availability", slug, query, scenario],
    queryFn: () => fetchAvailability(slug, query),
  });
}

export function useCreateHold(slug: string) {
  return useMutation({ mutationFn: (input: HoldInput) => createHold(slug, input) });
}

export function useHold(slug: string, id: string) {
  return useQuery({
    queryKey: ["public-hold", slug, id],
    queryFn: () => fetchHold(slug, id),
  });
}
