import { detail, failure } from "@/mocks/booking-access";
import { calendarView } from "@/mocks/booking-calendar";
import { changeStatus, createBooking, reschedule } from "@/mocks/booking-write";
import { cancelSchema } from "@/schemas/calendar";
import type { ApiErrorBody } from "@/schemas/common";

export function handleBookings(path: string, method: string, body: unknown): { data: unknown } | { error: ApiErrorBody } {
  const url = new URL(path, "http://mock.local");
  if (method === "GET" && url.pathname === "/calendar") {
    return calendarView(url.searchParams.get("branchId") ?? "", url.searchParams.get("artistId") ?? "");
  }
  if (method === "POST" && url.pathname === "/bookings") {
    return createBooking(body);
  }
  const match = url.pathname.match(/^\/bookings\/([^/]+)(?:\/(confirm|cancel|reschedule|no-show|hold))?$/);
  if (!match) {
    return failure("NOT_FOUND", "That booking was not found.", { id: ["Unknown id"] });
  }
  const id = match[1] ?? "";
  const action = match[2];
  if (method === "GET" && !action) {
    return detail(id);
  }
  if (method === "POST" && action === "confirm") {
    return changeStatus(id, "confirmed", "");
  }
  if (method === "POST" && action === "hold") {
    return changeStatus(id, "hold", "");
  }
  if (method === "POST" && (action === "no-show" || action === "cancel")) {
    const parsed = cancelSchema.safeParse(body);
    if (!parsed.success) {
      return failure("VALIDATION", "A reason is required.", { reason: ["required"] });
    }
    return changeStatus(id, action === "cancel" ? "cancelled" : "no_show", parsed.data.reason);
  }
  if (method === "POST" && action === "reschedule") {
    return reschedule(id, body);
  }
  return failure("NOT_FOUND", "That booking was not found.", { id: ["Unknown id"] });
}
