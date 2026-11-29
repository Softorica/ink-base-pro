"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { TaxForm } from "@/features/tax/tax-form";
import { useTaxes } from "@/features/tax/use-tax";
import { ApiError } from "@/lib/api/client";

export function TaxSettings() {
  const t = useTranslations("tax");
  const query = useTaxes();
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const profiles = query.data.profiles;
  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("summary")}</p>
      </header>
      <p className="rounded-md border border-border bg-muted/40 p-3 text-sm">{t("responsibility")}</p>
      {profiles.length === 0 ? <EmptyState title={t("empty")} description={t("emptyBody")} /> : (
        <ul className="space-y-2">
          {profiles.map((profile) => (
            <li key={profile.id}>
              <Link href={`/tax/${profile.id}`} className="block rounded-md border border-border p-3 text-sm">
                <span className="font-medium">{profile.name}</span>
                <span className="text-muted-foreground">{` · ${profile.jurisdiction} · ${profile.rateLabel} · ${t(profile.status)}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <TaxForm />
    </div>
  );
}
