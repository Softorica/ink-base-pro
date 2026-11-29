"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { assignStation, checkIn, fetchReception } from "@/features/reception/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useReception() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["reception", branchId, scenario],
    queryFn: fetchReception,
    enabled: Boolean(branchId),
  });
}

export function useCheckIn() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) => checkIn(bookingId),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["reception"] });
      void client.invalidateQueries({ queryKey: ["booking"] });
      void client.invalidateQueries({ queryKey: ["session"] });
    },
  });
}

export function useAssignStation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { bookingId: string; station: string }) => assignStation(input.bookingId, input.station),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["reception"] }),
  });
}
