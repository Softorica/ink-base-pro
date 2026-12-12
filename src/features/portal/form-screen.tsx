"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { FormRecord } from "@/features/forms/form-record";
import { SignForm } from "@/features/forms/sign-form";
import { ApiError } from "@/lib/api/client";
import type { IssuedView } from "@/schemas/forms";

import { usePortalMutation, usePortalQuery } from "./api";

export function PortalForm({ id }: { id: string }) {
  const t = useTranslations("consent");
  const router = useRouter();
  const query = usePortalQuery<IssuedView>(["form", id], `/portal/forms/${id}`);
  const sign = usePortalMutation<IssuedView>(`/portal/forms/${id}/sign`, ["form", id]);
  const resign = usePortalMutation<IssuedView>(`/portal/forms/${id}/resign`, ["form", id]);
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const form = query.data;
  return (
    <div className="space-y-4">
      <Link href="/portal/forms" className="text-sm text-primary">{t("back")}</Link>
      {form.status === "pending" ? (
        <>
          <p className="text-sm text-muted-foreground">{t("version", { number: form.versionNumber })}</p>
          <SignForm form={form} pending={sign.isPending} error={sign.error} onSubmit={(body) => sign.mutate(body)} />
        </>
      ) : <FormRecord form={form} />}
      {form.status === "outdated" ? (
        <div className="space-y-2">
          <p className="text-sm">{t("outdatedBody")}</p>
          <Button type="button" disabled={resign.isPending} onClick={() => resign.mutate(undefined, { onSuccess: (next) => router.push(`/portal/forms/${next.id}`) })}>{t("resign")}</Button>
        </div>
      ) : null}
    </div>
  );
}
