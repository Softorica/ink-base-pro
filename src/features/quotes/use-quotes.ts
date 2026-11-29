"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchQuote, fetchQuotePrefill, fetchQuotes, saveQuote } from "@/features/quotes/api";
import type { Quote } from "@/schemas/quotes";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useQuotes() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["quotes", branchId, scenario],
    queryFn: fetchQuotes,
    enabled: Boolean(branchId),
  });
}

export function useQuote(id: string) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["quote", id, branchId, scenario],
    queryFn: () => fetchQuote(id),
    enabled: Boolean(id && id !== "new" && branchId),
  });
}

export function useQuotePrefill(inquiryId: string) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["quote-prefill", inquiryId, branchId, scenario],
    queryFn: () => fetchQuotePrefill(inquiryId),
    enabled: Boolean(branchId),
  });
}

export function useSaveQuote(id = "") {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Pick<Quote, "clientId" | "inquiryId" | "taxProfileId" | "status" | "validUntil" | "lines">) => saveQuote(input, id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["quotes"] }),
  });
}
