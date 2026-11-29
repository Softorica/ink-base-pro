"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { archiveTax, fetchTax, fetchTaxes, saveTax } from "@/features/tax/api";
import type { TaxInput } from "@/schemas/tax";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

function scope() {
  return {
    branchId: useSessionStore.getState().branchId,
    scenario: useMockScenarioStore.getState().scenario,
  };
}

export function useTaxes() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["tax", branchId, scenario],
    queryFn: fetchTaxes,
    enabled: Boolean(branchId),
  });
}

export function useTax(id: string) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["tax", id, branchId, scenario],
    queryFn: () => fetchTax(id),
    enabled: Boolean(id && branchId),
  });
}

export function useSaveTax(id = "") {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: TaxInput) => saveTax(input, id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["tax"] }),
  });
}

export function useArchiveTax(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => archiveTax(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["tax", id, scope().branchId] });
      void client.invalidateQueries({ queryKey: ["tax"] });
    },
  });
}
