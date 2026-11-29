import { apiRequest } from "@/lib/api/client";
import { clientListSchema, clientProfileSchema, type ClientInput, type ClientList, type ClientProfile } from "@/schemas/clients";

export function fetchClients(query: { search: string; tag: string; segment: string; archived: boolean; page: number }) {
  const params = new URLSearchParams();
  if (query.search) {
    params.set("search", query.search);
  }
  if (query.tag) {
    params.set("tag", query.tag);
  }
  if (query.segment) {
    params.set("segment", query.segment);
  }
  if (query.archived) {
    params.set("archived", "1");
  }
  params.set("page", String(query.page));
  return apiRequest<ClientList>(`/clients?${params.toString()}`).then((result) => clientListSchema.parse(result.data));
}

export function fetchClient(id: string) {
  return apiRequest<ClientProfile>(`/clients/${id}`).then((result) => clientProfileSchema.parse(result.data));
}

export function createClient(input: ClientInput) {
  return apiRequest<{ id: string }>("/clients", { method: "POST", body: input }).then((result) => result.data.id);
}

export function saveClient(id: string, input: ClientInput) {
  return apiRequest<ClientProfile>(`/clients/${id}`, { method: "POST", body: input }).then((result) => clientProfileSchema.parse(result.data));
}

export function archiveClient(id: string) {
  return apiRequest<ClientProfile>(`/clients/${id}/archive`, { method: "POST", body: {} }).then((result) => clientProfileSchema.parse(result.data));
}

export function exportClient(id: string) {
  return apiRequest<unknown>(`/clients/${id}/export`, { method: "POST", body: {} }).then((result) => result.data);
}

export function saveSegment(input: { name: string; tag: string; search: string }) {
  return apiRequest<{ id: string }>("/clients/segments", { method: "POST", body: input });
}
