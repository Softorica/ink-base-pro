import { apiRequest } from "@/lib/api/client";
import {
  projectDetailSchema,
  projectListSchema,
  sharedMaterialsSchema,
  type ProjectDetail,
  type ProjectList,
  type SharedMaterials,
} from "@/schemas/projects";

export function fetchProjects(query: { search: string; status: string; artist: string; clientId: string }) {
  const params = new URLSearchParams();
  if (query.search) {
    params.set("search", query.search);
  }
  if (query.status) {
    params.set("status", query.status);
  }
  if (query.artist) {
    params.set("artist", query.artist);
  }
  if (query.clientId) {
    params.set("clientId", query.clientId);
  }
  return apiRequest<ProjectList>(`/projects?${params.toString()}`).then((result) => projectListSchema.parse(result.data));
}

export function fetchProject(id: string) {
  return apiRequest<ProjectDetail>(`/projects/${id}`).then((result) => projectDetailSchema.parse(result.data));
}

export function fetchSharedMaterials(id: string) {
  return apiRequest<SharedMaterials>(`/projects/${id}/shared`).then((result) => sharedMaterialsSchema.parse(result.data));
}

export function createProject(input: { clientId: string; style: string; size: string; placement: string; estimate: string }) {
  return apiRequest<{ id: string }>("/projects", { method: "POST", body: input }).then((result) => result.data.id);
}

export function linkProjectSession(id: string, bookingId: string) {
  return apiRequest<ProjectDetail>(`/projects/${id}/sessions`, { method: "POST", body: { bookingId } }).then((result) => projectDetailSchema.parse(result.data));
}

export function reassignProjectArtist(id: string, artistId: string) {
  return apiRequest<ProjectDetail>(`/projects/${id}/artist`, { method: "POST", body: { artistId } }).then((result) => projectDetailSchema.parse(result.data));
}

export function addProjectReference(id: string, input: { name: string; size: number; shared: boolean }) {
  return apiRequest<ProjectDetail>(`/projects/${id}/references`, { method: "POST", body: input }).then((result) => projectDetailSchema.parse(result.data));
}
