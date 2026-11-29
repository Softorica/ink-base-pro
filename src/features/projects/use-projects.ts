import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { addProjectReference, createProject, fetchProject, fetchProjects, fetchSharedMaterials, linkProjectSession, reassignProjectArtist } from "@/features/projects/api";
import { addDesignVersion, approveDesign, commentOnDesign, requestDesignApproval } from "@/features/designs/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

function useScope() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return { branchId, scenario };
}

export function useProjectList(query: { search: string; status: string; artist: string; clientId: string }) {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["projects", branchId, scenario, query],
    queryFn: () => fetchProjects(query),
    enabled: Boolean(branchId),
    placeholderData: keepPreviousData,
  });
}

export function useProject(id: string) {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["project", id, branchId, scenario],
    queryFn: () => fetchProject(id),
    enabled: Boolean(branchId && id),
  });
}

export function useSharedMaterials(id: string) {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["project-shared", id, branchId, scenario],
    queryFn: () => fetchSharedMaterials(id),
    enabled: Boolean(branchId && id),
  });
}

function useRefresh(id: string) {
  const client = useQueryClient();
  return () => {
    void client.invalidateQueries({ queryKey: ["project", id] });
    void client.invalidateQueries({ queryKey: ["project-shared", id] });
    void client.invalidateQueries({ queryKey: ["projects"] });
  };
}

export function useCreateProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createProject,
    onSuccess: () => void client.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useLinkSession(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (bookingId: string) => linkProjectSession(id, bookingId), onSuccess: refresh });
}

export function useReassignArtist(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (artistId: string) => reassignProjectArtist(id, artistId), onSuccess: refresh });
}

export function useAddReference(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (input: { name: string; size: number; shared: boolean }) => addProjectReference(id, input), onSuccess: refresh });
}

export function useAddVersion(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (input: { notes: string; shared: boolean }) => addDesignVersion(id, input), onSuccess: refresh });
}

export function useRequestApproval(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: () => requestDesignApproval(id), onSuccess: refresh });
}

export function useApproveDesign(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (versionId: string) => approveDesign(id, versionId), onSuccess: refresh });
}

export function useDesignComment(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (input: { designId: string; body: string }) => commentOnDesign(id, input.designId, input.body), onSuccess: refresh });
}
