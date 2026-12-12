"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { ArrivalCard } from "@/features/reception/arrival-card";
import { WalkIn } from "@/features/reception/walk-in";
import { useReception } from "@/features/reception/use-reception";
import { ApiError } from "@/lib/api/client";
import type { ReceptionView } from "@/schemas/sessions";

export function ReceptionBoard() {
  const t = useTranslations("reception");
  const query = useReception();
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const data = query.data;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("summary")}</p>
        </div>
        <Link href="/kiosk" className="text-sm text-primary">{t("openKiosk")}</Link>
      </header>
      {data.arrivals.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : <Queue data={data} />}
      <Stations data={data} />
      <WalkIn />
    </div>
  );
}

function Queue({ data }: { data: ReceptionView }) {
  return (
    <div className="space-y-3">
      {data.arrivals.map((arrival) => (
        <ArrivalCard key={arrival.bookingId} arrival={arrival} stations={data.stations} />
      ))}
    </div>
  );
}

function Stations({ data }: { data: ReceptionView }) {
  const t = useTranslations("reception");
  return (
    <section aria-label={t("stations")} className="grid gap-3 sm:grid-cols-2">
      {data.stations.map((station) => (
        <div key={station} className="rounded-md border border-border p-3">
          <h2 className="text-sm font-semibold">{station}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {data.arrivals.filter((item) => item.station === station).map((item) => (
              <li key={item.bookingId}>{item.clientName}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
