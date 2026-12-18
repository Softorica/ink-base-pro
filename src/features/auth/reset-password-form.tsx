"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { fetchTokenStatus, postReset } from "@/features/auth/api";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthNotice } from "@/features/auth/auth-notice";
import { readAuthFailure } from "@/features/auth/auth-failure";
import { PasswordField } from "@/features/auth/password-field";
import { useZodForm } from "@/hooks/use-zod-form";
import { resetSchema, type AuthErrorCode } from "@/schemas/auth";

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [banner, setBanner] = useState<string | null>(null);
  const [retry, setRetry] = useState<string | null>(null);
  const status = useQuery({
    queryKey: ["auth", "reset", token],
    queryFn: () => fetchTokenStatus(`/auth/password/reset?token=${encodeURIComponent(token)}`),
    enabled: token.length > 0,
  });
  const form = useZodForm(resetSchema, { defaultValues: { token, password: "", confirmPassword: "" } });
  const mutation = useMutation({
    mutationFn: postReset,
    onSuccess: () => {
      toast(t("passwordUpdated"));
      router.push("/login");
    },
    onError: (error) => {
      const failure = readAuthFailure(error);
      if (failure.kind === "fields") {
        for (const [field, messages] of Object.entries(failure.fields)) {
          form.setError(field as "password" | "confirmPassword", { message: messages[0] as AuthErrorCode });
        }
        return;
      }
      if (failure.kind === "retry") {
        setRetry(failure.message || t("errors.retry"));
        return;
      }
      if (failure.kind === "banner") {
        setBanner(failure.code);
      }
    },
  });

  return (
    <AuthCard title={t("resetTitle")} description={t("resetSummary")}>
      {!token ? <EmptyState title={t("resetEmpty")} description={t("resetEmptyBody")} /> : null}
      {token && status.isPending ? <LoadingState /> : null}
      {token && status.isError ? (
        <ErrorState message={t("errors.retry")} onRetry={() => void status.refetch()} />
      ) : null}
      {status.data && status.data.status !== "valid" ? (
        <AuthNotice role="status" tone="info">{t(`token.${status.data.status}`)}</AuthNotice>
      ) : null}
      {banner ? <AuthNotice role="alert" tone="danger">{t(`errors.${banner}`)}</AuthNotice> : null}
      {retry ? (
        <ErrorState
          message={retry}
          onRetry={() => mutation.mutate({ token, password: form.getValues("password"), confirmPassword: form.getValues("confirmPassword") })}
        />
      ) : null}
      {status.data?.status === "valid" ? (
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => {
            if (mutation.isPending) {
              return;
            }
            setBanner(null);
            setRetry(null);
            mutation.mutate({ ...values, token });
          })}
          noValidate
        >
          {mutation.isPending ? <LoadingState /> : null}
          <PasswordField id="password" label={t("newPassword")} autoComplete="new-password" error={form.formState.errors.password?.message} {...form.register("password")} />
          <PasswordField id="confirmPassword" label={t("confirmPassword")} autoComplete="new-password" error={form.formState.errors.confirmPassword?.message} {...form.register("confirmPassword")} />
          <Button type="submit" className="w-full" disabled={mutation.isPending}>{t("setPassword")}</Button>
        </form>
      ) : null}
      <Link href="/forgot-password" className="text-sm underline-offset-4 hover:underline">{t("requestNewLink")}</Link>
    </AuthCard>
  );
}
