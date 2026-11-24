import { apiRequest } from "@/lib/api/client";
import {
  checkoutResultSchema,
  holdViewSchema,
  publicAvailabilitySchema,
  type CheckoutResult,
  type HoldView,
  type PublicAvailability,
} from "@/schemas/public-booking";

export type HoldInput = {
  serviceId: string;
  artistId: string;
  branchId: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  age: true;
};

export function fetchAvailability(slug: string, query: { serviceId: string; artistId: string; branchId: string; date: string }) {
  const params = new URLSearchParams();
  if (query.serviceId) params.set("serviceId", query.serviceId);
  if (query.artistId) params.set("artistId", query.artistId);
  if (query.branchId) params.set("branchId", query.branchId);
  if (query.date) params.set("date", query.date);
  return apiRequest<PublicAvailability>(`/public/studios/${slug}/availability?${params.toString()}`).then((result) =>
    publicAvailabilitySchema.parse(result.data),
  );
}

export function createHold(slug: string, input: HoldInput) {
  return apiRequest<HoldView>(`/public/studios/${slug}/booking-holds`, { method: "POST", body: input }).then((result) =>
    holdViewSchema.parse(result.data),
  );
}

export function fetchHold(slug: string, id: string) {
  return apiRequest<HoldView>(`/public/studios/${slug}/booking-holds/${id}`).then((result) => holdViewSchema.parse(result.data));
}

export function payHold(slug: string, input: { holdId: string; method: "card" | "bank"; acceptPolicy: boolean }) {
  return apiRequest<CheckoutResult>(`/public/studios/${slug}/checkout`, { method: "POST", body: input }).then((result) =>
    checkoutResultSchema.parse(result.data),
  );
}

export function verifyHold(slug: string, holdId: string) {
  return apiRequest<CheckoutResult>(`/public/studios/${slug}/payments/verify`, { method: "POST", body: { holdId } }).then((result) =>
    checkoutResultSchema.parse(result.data),
  );
}

export function cancelHold(slug: string, id: string) {
  return apiRequest<CheckoutResult>(`/public/studios/${slug}/bookings/${id}/cancel`, { method: "POST", body: {} }).then((result) =>
    checkoutResultSchema.parse(result.data),
  );
}
