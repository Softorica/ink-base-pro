"use client";

import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { FormRecord } from "@/features/forms/form-record";
import { SignForm } from "@/features/forms/sign-form";
import { usePublicSign, useSignForm } from "@/features/forms/use-forms";

export function PublicSign({ token }: { token: string }) {
  const t = useTranslations("consent");
  const query = useSignForm(token);
  const sign = usePublicSign(token);
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  const form = sign.data ?? query.data;
  return (
    <main className="mx-auto min-h-full max-w-xl overflow-x-hidden px-4 py-8">
      {form.status === "pending" ? (
        <div className="space-y-4">
          <h1 className="text-xl font-semibold">{form.templateName}</h1>
          <p className="text-sm">{t("summary")}</p>
          <p className="text-sm">{form.consentText}</p>
          <SignForm form={form} pending={sign.isPending} error={sign.error} onSubmit={(body) => sign.mutate(body)} />
        </div>
      ) : (
        <FormRecord form={form} />
      )}
    </main>
  );
}
