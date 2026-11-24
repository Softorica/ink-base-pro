export const PAYMENT_STATUSES = [
  "draft",
  "initiated",
  "pending",
  "verified",
  "failed",
  "refunded",
  "partially_refunded",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
