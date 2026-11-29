import { apiRequest } from "@/lib/api/client";
import { receptionSchema, type ReceptionView } from "@/schemas/sessions";

export function fetchReception() {
  return apiRequest<ReceptionView>("/reception").then((result) => receptionSchema.parse(result.data));
}

export function checkIn(bookingId: string) {
  return apiRequest<ReceptionView>(`/reception/${bookingId}/check-in`, { method: "POST", body: {} }).then((result) =>
    receptionSchema.parse(result.data),
  );
}

export function assignStation(bookingId: string, station: string) {
  return apiRequest<ReceptionView>(`/reception/${bookingId}/station`, { method: "POST", body: { station } }).then((result) =>
    receptionSchema.parse(result.data),
  );
}
