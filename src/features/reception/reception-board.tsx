"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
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
      <PageHeader title={t("title")} description={t("summary")} actions={<Link href="/kiosk" className="text-sm font-medium text-primary">{t("openKiosk")}</Link>} />
      <Stations data={data} />
      {data.arrivals.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : <Queue data={data} />}
      <WalkIn />
    </div>
  );
}

function Queue({ data }: { data: ReceptionView }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {data.arrivals.map((arrival) => (
        <ArrivalCard key={arrival.bookingId} arrival={arrival} stations={data.stations} />
      ))}
    </div>
  );
}

function Stations({ data }: { data: ReceptionView }) {
  const t = useTranslations("reception");
  return (
    <section aria-label={t("stations")} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {data.stations.map((station) => {
        const seated = data.arrivals.filter((item) => item.station === station);
        return (
          <div key={station} className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{station}</h2>
            <p className="mt-1 text-2xl font-semibold">{seated.length}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {seated.map((item) => (
                <li key={item.bookingId}>{item.clientName}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
