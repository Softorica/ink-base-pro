"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useArchiveTax, useTax } from "@/features/tax/use-tax";
import { ApiError } from "@/lib/api/client";

export function TaxDetail({ id }: { id: string }) {
  const t = useTranslations("tax");
  const query = useTax(id);
  const archive = useArchiveTax(id);
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && (query.error.code === "FORBIDDEN" || query.error.code === "NOT_FOUND")) {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const profile = query.data;
  const locked = profile.status === "published" || profile.status === "archived";
  const major = Math.floor(profile.rateBps / 100);
  const minor = (profile.rateBps % 100).toString().padStart(2, "0");
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/tax" className="text-sm text-primary">{t("back")}</Link>
      <header>
        <h1 className="text-xl font-semibold">{profile.name}</h1>
        <p className="text-sm text-muted-foreground">{t("version", { number: profile.version })} · {t(profile.status)}</p>
      </header>
      {profile.status === "published" ? <p className="text-sm">{t("immutable")}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Locked id="tax-detail-name" label={t("name")} value={profile.name} locked={locked} />
        <Locked id="tax-detail-jurisdiction" label={t("jurisdiction")} value={profile.jurisdiction} locked={locked} />
        <Locked id="tax-detail-rate" label={t("rate")} value={`${major}.${minor}`} locked={locked} />
        <Locked id="tax-detail-from" label={t("from")} value={profile.effectiveFrom} locked={locked} />
        <Locked id="tax-detail-to" label={t("to")} value={profile.effectiveTo} locked={locked} />
      </div>
      {profile.status === "published" ? (
        <Button type="button" variant="outline" disabled={archive.isPending} onClick={() => archive.mutate()}>{t("archive")}</Button>
      ) : null}
    </div>
  );
}

function Locked({ id, label, value, locked }: { id: string; label: string; value: string; locked: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} disabled={locked} readOnly />
    </div>
  );
}
