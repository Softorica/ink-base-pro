"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchEmbed, saveEmbed } from "@/features/embed/api";
import type { EmbedSettings } from "@/schemas/embed";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useEmbed() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["embed", branchId, scenario],
    queryFn: () => fetchEmbed(),
    enabled: Boolean(branchId),
  });
}

export function useSaveEmbed() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Pick<EmbedSettings, "theme" | "size" | "origin" | "branchId">) => saveEmbed(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["embed"] }),
  });
}
