"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { ApiError } from "@/lib/api/client";

import { usePortalQuery } from "./api";

type Visit = { id: string; serviceName: string; startsAt: string; status: string };
type Home = { upcoming: Visit[]; past: Visit[]; action: { title: string; href: string } | null };

export function AppointmentsScreen() {
  const t = useTranslations("portal");
  const query = usePortalQuery<Home>(["appointments"], "/portal/appointments");
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const next = query.data.upcoming[0];
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">{t("appointments")}</h1>
      {next ? (
        <article className="rounded-md border border-border p-4">
          <h2 className="font-medium">{next.serviceName}</h2>
          <p className="text-sm text-muted-foreground">{next.startsAt}</p>
          <Link href={`/portal/bookings/${next.id}`} className="text-sm text-primary">{t("manage")}</Link>
        </article>
      ) : query.data.action ? (
        <article className="rounded-md border border-border p-4">
          <h2 className="font-medium">{query.data.action.title}</h2>
          <Link href={query.data.action.href} className="text-sm text-primary">{query.data.action.title}</Link>
        </article>
      ) : (
        <EmptyState title={t("appointments")} description={t("noVisits")} />
      )}
      <section>
        <h2 className="mb-2 text-sm font-semibold">{t("past")}</h2>
        {query.data.past.length === 0 ? <p className="text-sm text-muted-foreground">{t("noVisits")}</p> : (
          <ul className="space-y-2">
            {query.data.past.map((item) => (
              <li key={item.id}><Link href={`/portal/bookings/${item.id}`}>{`${item.serviceName} · ${t(item.status)}`}</Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
