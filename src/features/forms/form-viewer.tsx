"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { FormRecord } from "@/features/forms/form-record";
import { SignForm } from "@/features/forms/sign-form";
import { useIssuedForm, useSignIssued } from "@/features/forms/use-forms";
import { ApiError } from "@/lib/api/client";

export function FormViewer({ id }: { id: string }) {
  const t = useTranslations("consent");
  const query = useIssuedForm(id);
  const sign = useSignIssued(id);
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const form = sign.data ?? query.data;
  return (
    <div className="max-w-full space-y-4">
      <Link href="/forms" className="text-sm text-primary">{t("back")}</Link>
      {form.status === "pending" ? (
        <>
          <h1 className="text-xl font-semibold">{form.templateName}</h1>
          <p className="text-sm">{form.consentText}</p>
          <SignForm form={form} pending={sign.isPending} error={sign.error} onSubmit={(body) => sign.mutate(body)} />
        </>
      ) : (
        <FormRecord form={form} />
      )}
    </div>
  );
}
