"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useCheckIn } from "@/features/reception/use-reception";
import type { BookingDetail } from "@/schemas/calendar";

export function BookingCheckIn({ booking, onChanged }: { booking: BookingDetail; onChanged: () => void }) {
  const t = useTranslations("reception");
  const checkIn = useCheckIn();
  if (booking.status === "cancelled") {
    return null;
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {booking.queueStatus === "expected" ? (
        <Button type="button" disabled={checkIn.isPending} onClick={() => checkIn.mutate(booking.id, { onSuccess: onChanged })}>
          {t("checkIn")}
        </Button>
      ) : null}
      <Link href={`/sessions/${booking.id}`} className="text-sm text-primary">{t("openSession")}</Link>
    </div>
  );
}
