"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { consumeSessionLot, fetchSession, postSession, saveSessionNotes } from "@/features/sessions/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useSession(id: string) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["session", id, branchId, scenario],
    queryFn: () => fetchSession(id),
    enabled: Boolean(branchId && id),
  });
}

export function useSessionAction(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (action: "start" | "pause" | "resume" | "finish") => postSession(id, action),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["session", id] });
      void client.invalidateQueries({ queryKey: ["booking", id] });
      void client.invalidateQueries({ queryKey: ["project"] });
      void client.invalidateQueries({ queryKey: ["reception"] });
    },
  });
}

export function useConsumeLot(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { lotId: string; units: string }) => consumeSessionLot(id, input.lotId, input.units),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["session", id] }),
  });
}

export function useSessionNotes(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { notes: string; materials: string[] }) => saveSessionNotes(id, input.notes, input.materials),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["session", id] }),
  });
}
