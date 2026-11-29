import Link from "next/link";
import { useTranslations } from "next-intl";

import { PaymentBadge, StatusBadge } from "@/components/shared/status-badge";
import { wallClockIso } from "@/lib/studio-dates";
import type { BookingDetail } from "@/schemas/calendar";

export function BookingFacts({ booking }: { booking: BookingDetail }) {
  const t = useTranslations("calendar");
  const status = useTranslations("dashboard.status");
  const stamp = wallClockIso(booking.startsAt, booking.timezone).replace("T", " ").replace(":00Z", "");
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">
            <Link href={`/clients/${booking.clientId}`} className="underline-offset-2 hover:underline">{booking.clientName}</Link>
          </h1>
          <p className="text-sm text-muted-foreground">{t("detail")}</p>
        </div>
        <StatusBadge status={booking.status} label={status(booking.status)} />
      </header>
      <dl className="grid gap-3 rounded-md border border-border bg-card p-4 text-sm sm:grid-cols-2">
        <Item label={t("service")} value={booking.serviceName} />
        <Item label={t("artist")} value={booking.artistName} />
        <Item label={t("station")} value={booking.station} />
        <div>
          <dt className="text-muted-foreground">{t("time")}</dt>
          <dd data-testid="booking-time">{stamp}</dd>
        </div>
        <Item label={t("notes")} value={booking.notes || "—"} />
        {booking.consentStatus === "outdated" || booking.consentStatus === "pending" ? (
          <Item label={t("consent")} value={booking.consentStatus === "outdated" ? t("consentOutdated") : t("consentPending")} />
        ) : null}
        {booking.projectId ? (
          <div>
            <dt className="text-muted-foreground">{t("project")}</dt>
            <dd><Link href={`/projects/${booking.projectId}`}>Project</Link></dd>
          </div>
        ) : null}
        {booking.holdExpiresAt ? (
          <Item label={t("holdUntil")} value={wallClockIso(booking.holdExpiresAt, booking.timezone).slice(0, 16).replace("T", " ")} />
        ) : null}
        <div>
          <dt className="text-muted-foreground">{t("deposit")}</dt>
          <dd>
            <PaymentBadge status={booking.depositStatus} label={t(`payment.${booking.depositStatus}`)} />
          </dd>
        </div>
      </dl>
    </>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
