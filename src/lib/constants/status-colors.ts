import type { BookingStatus } from "@/lib/constants/booking";

/** Single status palette. Badges and calendar events both read these tokens. */
export const STATUS_COLORS: Record<BookingStatus, { background: string; color: string }> = {
  pending: { background: "var(--status-pending-bg)", color: "var(--status-pending-fg)" },
  confirmed: { background: "var(--status-confirmed-bg)", color: "var(--status-confirmed-fg)" },
  hold: { background: "var(--status-hold-bg)", color: "var(--status-hold-fg)" },
  no_show: { background: "var(--status-no-show-bg)", color: "var(--status-no-show-fg)" },
  cancelled: { background: "var(--status-cancelled-bg)", color: "var(--status-cancelled-fg)" },
  completed: { background: "var(--status-completed-bg)", color: "var(--status-completed-fg)" },
};

export const QUEUE_COLORS = {
  expected: STATUS_COLORS.pending,
  checked_in: STATUS_COLORS.confirmed,
  in_session: STATUS_COLORS.hold,
  completed: STATUS_COLORS.completed,
  no_show: STATUS_COLORS.no_show,
} as const;
