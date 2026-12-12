"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { FormRecord } from "@/features/forms/form-record";
import { SignForm } from "@/features/forms/sign-form";
import { ApiError } from "@/lib/api/client";

import { useKioskStore } from "./kiosk-store";
import { useKioskPost, useKioskVisit, type KioskVisit } from "./use-kiosk";

export function KioskForms() {
  const t = useTranslations("kiosk");
  const consent = useTranslations("consent");
  const router = useRouter();
  const token = useKioskStore((state) => state.token);
  const reset = useKioskStore((state) => state.reset);
  const query = useKioskVisit(token);
  const resign = useKioskPost<KioskVisit>(`/kiosk/forms/${query.data?.forms[0]?.id ?? "none"}/resign`);
  const sign = useKioskPost<KioskVisit>(`/kiosk/forms/${query.data?.forms[0]?.id ?? "none"}/sign`);
  const checkIn = useKioskPost<{ status: string }>("/kiosk/check-in");
  if (!token) {
    return <EmptyState title={t("title")} description={t("empty")} />;
  }
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const visit = query.data;
  const form = visit.forms[0];
  const blocked = visit.consent === "pending" || visit.consent === "outdated";
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-3xl font-semibold">{visit.clientName}</h1>
      <p className="text-lg">{visit.reference}</p>
      <p className="text-lg">{visit.serviceName}</p>
      <p className="text-lg">{visit.artistName}</p>
      <p className="text-lg">{visit.startsAt}</p>
      {visit.projectName ? <p className="text-lg">{`${t("project")} ${visit.projectName}`}</p> : null}
      <p className="text-lg">{consent("version", { number: form?.versionNumber ?? visit.versionNumber })}</p>
      {form?.status === "outdated" ? (
        <div className="space-y-3">
          <p className="text-lg">{consent("outdatedBody")}</p>
          <Button type="button" className="h-14 text-lg" disabled={resign.isPending} onClick={() => resign.mutate({ token })}>{consent("resign")}</Button>
        </div>
      ) : null}
      {form?.status === "pending" ? <SignForm form={form} pending={sign.isPending} error={sign.error} padHeight={280} onSubmit={(body) => sign.mutate({ ...(body as object), token })} /> : null}
      {form && form.status === "signed" ? <FormRecord form={form} /> : null}
      {blocked ? <p className="text-lg">{t("blocked")}</p> : (
        <Button type="button" className="h-14 text-lg" disabled={checkIn.isPending} onClick={() => checkIn.mutate({ token }, { onSuccess: () => { reset(); router.push("/kiosk/done"); } })}>{t("checkIn")}</Button>
      )}
    </div>
  );
}
