import { apiRequest } from "@/lib/api/client";
import { sessionViewSchema, type SessionView } from "@/schemas/sessions";

export function fetchSession(id: string) {
  return apiRequest<SessionView>(`/sessions/${id}`).then((result) => sessionViewSchema.parse(result.data));
}

export function postSession(id: string, action: "start" | "pause" | "resume" | "finish") {
  return apiRequest<SessionView>(`/sessions/${id}/${action}`, { method: "POST", body: {} }).then((result) =>
    sessionViewSchema.parse(result.data),
  );
}

export function consumeSessionLot(id: string, lotId: string, units: string) {
  return apiRequest<SessionView>(`/sessions/${id}/lots`, { method: "POST", body: { lotId, units } }).then((result) =>
    sessionViewSchema.parse(result.data),
  );
}

export function saveSessionNotes(id: string, notes: string, materials: string[]) {
  return apiRequest<SessionView>(`/sessions/${id}/notes`, { method: "POST", body: { notes, materials } }).then((result) =>
    sessionViewSchema.parse(result.data),
  );
}
