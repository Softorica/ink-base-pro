import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { archiveClient, createClient, exportClient, fetchClient, fetchClients, saveClient, saveSegment } from "@/features/clients/api";
import type { ClientInput } from "@/schemas/clients";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useClientList(query: { search: string; tag: string; segment: string; archived: boolean; page: number }) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["clients", branchId, scenario, query],
    queryFn: () => fetchClients(query),
    enabled: Boolean(branchId),
    placeholderData: keepPreviousData,
  });
}

export function useClient(id: string) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["client", id, branchId, scenario],
    queryFn: () => fetchClient(id),
    enabled: Boolean(branchId && id),
  });
}

export function useCreateClient() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ClientInput) => createClient(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["clients"] }),
  });
}

export function useSaveClient(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ClientInput) => saveClient(id, input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["client", id] });
      void client.invalidateQueries({ queryKey: ["clients"] });
    },
  });
}

export function useArchiveClient(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => archiveClient(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["client", id] });
      void client.invalidateQueries({ queryKey: ["clients"] });
    },
  });
}

export function useExportClient(id: string) {
  return useMutation({ mutationFn: () => exportClient(id) });
}

export function useSaveSegment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: saveSegment,
    onSuccess: () => void client.invalidateQueries({ queryKey: ["clients"] }),
  });
}
