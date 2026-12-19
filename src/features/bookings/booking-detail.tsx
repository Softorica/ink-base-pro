"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { BookingActions } from "@/features/bookings/booking-actions";
import { BookingCheckIn } from "@/features/bookings/booking-check-in";
import { BookingFacts } from "@/features/bookings/booking-facts";
import { OfferDialog } from "@/features/bookings/offer-dialog";
import { fetchBooking } from "@/features/bookings/api";
import { ApiError } from "@/lib/api/client";
import type { SlotOffer } from "@/schemas/calendar";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function BookingDetailScreen({ id }: { id: string }) {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["booking", id], queryFn: () => fetchBooking(id) });
  const refresh = () => {
    void client.invalidateQueries({ queryKey: ["booking", id] });
    void client.invalidateQueries({ queryKey: ["calendar"] });
    void client.invalidateQueries({ queryKey: ["reception"] });
  };
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && (query.error.code === "FORBIDDEN" || query.error.code === "NOT_FOUND")) {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <Detail id={id} booking={query.data} onChanged={refresh} />;
}

function Detail({
  booking,
  onChanged,
}: {
  id: string;
  booking: Parameters<typeof BookingFacts>[0]["booking"];
  onChanged: () => void;
}) {
  const t = useTranslations("calendar");
  const params = useSearchParams();
  const [offers, setOffers] = useState<SlotOffer[]>([]);
  const back = new URLSearchParams();
  for (const key of ["artist", "station", "status", "view", "date"]) {
    const value = params.get(key);
    if (value) {
      back.set(key, value);
    }
  }
  const href = back.size ? `/calendar?${back.toString()}` : "/calendar";
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href={href} className="text-sm text-primary">{t("back")}</Link>
      <BookingFacts booking={booking} />
      <BookingCheckIn booking={booking} onChanged={onChanged} />
      <BookingActions booking={booking} onChanged={onChanged} onOffers={setOffers} />
      <section>
        <h2 className="mb-2 text-base font-semibold">{t("history")}</h2>
        {booking.history.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noHistory")}</p>
        ) : (
          <ol className="space-y-2 border-l border-border pl-4 text-sm">
            {booking.history.map((entry) => (
              <li key={`${entry.at}-${entry.action}`} className="relative rounded-lg border border-border bg-card px-3 py-2">
                {t(`actions.${entry.action}`)} · {entry.actorName}
                {entry.reason ? ` · ${entry.reason}` : ""}
              </li>
            ))}
          </ol>
        )}
      </section>
      <OfferDialog offers={offers} onClose={() => setOffers([])} />
    </div>
  );
}
