export const BOOKING_STATUSES = ["pending", "confirmed", "hold", "no_show", "cancelled", "completed"] as const;

export const BOOKING_STATIONS = ["Chair 1", "Chair 2"] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];
