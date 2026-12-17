"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { archiveService, duplicateService, fetchEligibility, fetchService, fetchServices, removeAddon, restoreService, saveAddon, saveEligibility, savePriceRule, saveService } from "@/features/services/api";
import type { AddonInput, CatalogSave } from "@/schemas/catalog";
import type { EligibilityView } from "@/schemas/eligibility";
import { notifySaved } from "@/lib/feedback";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

function useScope() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return { branchId, scenario };
}

export function useServices() {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["services", branchId, scenario],
    queryFn: () => fetchServices(),
    enabled: Boolean(branchId),
  });
}

export function useService(id?: string) {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["service", id, branchId, scenario],
    queryFn: () => fetchService(id ?? ""),
    enabled: Boolean(id && branchId),
  });
}

export function useSaveService(id: string | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CatalogSave) => saveService(id, input),
    onSuccess: () => {
      notifySaved("Saved");
      void client.invalidateQueries({ queryKey: ["services"] });
      void client.invalidateQueries({ queryKey: ["service"] });
      void client.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
}

export function useArchiveService(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => archiveService(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["services"] });
      void client.invalidateQueries({ queryKey: ["service"] });
      void client.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
}

export function useRestoreService(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => restoreService(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["services"] });
      void client.invalidateQueries({ queryKey: ["service"] });
    },
  });
}

export function useDuplicateService() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => duplicateService(id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useSavePriceRule(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { kind: "fixed" | "hourly" | "session"; amount: string }) => savePriceRule(id, input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["service"] }),
  });
}

export function useSaveAddon(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: AddonInput) => saveAddon(id, input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["service"] });
    },
  });
}

export function useRemoveAddon(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (addonId: string) => removeAddon(id, addonId),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["service"] }),
  });
}

export function useEligibility(id?: string) {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["eligibility", id, branchId, scenario],
    queryFn: () => fetchEligibility(id ?? ""),
    enabled: Boolean(id && branchId),
  });
}

export function useSaveEligibility(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (cells: EligibilityView["cells"]) => saveEligibility(id, cells),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["eligibility"] });
      void client.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
}
