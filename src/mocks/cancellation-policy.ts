import { formatMinor } from "@/lib/money";
import { db } from "@/mocks/db";
import type { Booking } from "@/schemas/entities";

const SAMPLE = { noticeHours: 48, feeMinor: 2500 };

export function visitChangeTerms(booking: Pick<Booking, "organizationId" | "startsAt" | "status" | "depositStatus" | "depositAmountCents">) {
  const policy = db.organizations.find((item) => item.id === booking.organizationId)?.cancellationPolicy ?? SAMPLE;
  const keepDeposit = db.studioPrefs.find((item) => item.organizationId === booking.organizationId)?.keepDeposit !== false;
  const hours = (Date.parse(booking.startsAt) - Date.now()) / 3_600_000;
  const allowed = booking.status !== "cancelled" && booking.status !== "completed" && booking.status !== "no_show" && hours > 0;
  const inside = allowed && hours < policy.noticeHours;
  return {
    allowed,
    feeMinor: inside ? policy.feeMinor : 0,
    depositMinor: inside && keepDeposit && booking.depositStatus === "verified" ? booking.depositAmountCents : 0,
  };
}

export function cancellationCopy(booking: Booking, appointmentPolicy: string) {
  const terms = visitChangeTerms(booking);
  const fee = terms.feeMinor > 0 ? ` Cancellation fee ${formatMinor(terms.feeMinor, "USD")}.` : " A cancellation releases the slot.";
  const deposit = terms.depositMinor > 0 ? ` Deposit ${formatMinor(terms.depositMinor, "USD")} is kept.` : "";
  return `${appointmentPolicy}${fee}${deposit}`;
}
