import { apiRequest } from "@/lib/api/client";
import {
  bookingDetailSchema,
  calendarSchema,
  type BookingDetail,
  type CalendarView,
  type CreateBookingInput,
  type RescheduleInput,
  type WaitlistInput,
} from "@/schemas/calendar";

export function fetchCalendar(branchId: string, artistId: string) {
  const query = new URLSearchParams({ branchId, artistId });
  return apiRequest<CalendarView>(`/calendar?${query.toString()}`).then((result) => calendarSchema.parse(result.data));
}

export function createBooking(input: CreateBookingInput) {
  return apiRequest<BookingDetail>("/bookings", { method: "POST", body: input }).then((result) =>
    bookingDetailSchema.parse(result.data),
  );
}

export function fetchBooking(id: string) {
  return apiRequest<BookingDetail>(`/bookings/${id}`).then((result) => bookingDetailSchema.parse(result.data));
}

export function confirmBooking(id: string) {
  return apiRequest<BookingDetail>(`/bookings/${id}/confirm`, { method: "POST", body: {} }).then((result) =>
    bookingDetailSchema.parse(result.data),
  );
}

export function cancelBooking(id: string, reason: string) {
  return apiRequest<BookingDetail>(`/bookings/${id}/cancel`, { method: "POST", body: { reason } }).then((result) =>
    bookingDetailSchema.parse(result.data),
  );
}

export function rescheduleBooking(id: string, input: RescheduleInput) {
  return apiRequest<BookingDetail>(`/bookings/${id}/reschedule`, { method: "POST", body: input }).then((result) =>
    bookingDetailSchema.parse(result.data),
  );
}

export function holdBooking(id: string) {
  return apiRequest<BookingDetail>(`/bookings/${id}/hold`, { method: "POST", body: {} }).then((result) =>
    bookingDetailSchema.parse(result.data),
  );
}

export function markNoShow(id: string, reason: string) {
  return apiRequest<BookingDetail>(`/bookings/${id}/no-show`, { method: "POST", body: { reason } }).then((result) =>
    bookingDetailSchema.parse(result.data),
  );
}

export function addWaitlist(input: WaitlistInput) {
  return apiRequest<{ id: string }>("/waitlist", { method: "POST", body: input });
}

export function removeWaitlist(id: string) {
  return apiRequest<{ id: string }>(`/waitlist/${id}/remove`, { method: "POST", body: {} });
}

export function offerWaitlist(id: string, input: { date: string; time: string; artistId: string }) {
  return apiRequest<{ id: string }>(`/waitlist/${id}/offer`, { method: "POST", body: input });
}

export function bookWaitlist(id: string) {
  return apiRequest<BookingDetail>(`/waitlist/${id}/book`, { method: "POST", body: {} }).then((result) =>
    bookingDetailSchema.parse(result.data),
  );
}
