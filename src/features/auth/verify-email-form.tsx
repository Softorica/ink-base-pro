"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { fetchTokenStatus, postChangeEmail, postResend, postVerify } from "@/features/auth/api";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthNotice } from "@/features/auth/auth-notice";
import { readAuthFailure } from "@/features/auth/auth-failure";
import { TextField } from "@/features/auth/text-field";
import { useCooldown } from "@/features/auth/use-cooldown";
import { useZodForm } from "@/hooks/use-zod-form";
import { changeEmailSchema, verifyResendSchema } from "@/schemas/auth";

export function VerifyEmailForm() {
  const t = useTranslations("auth");
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const initialEmail = params.get("email") ?? "";
  const [banner, setBanner] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [retry, setRetry] = useState<string | null>(null);
  const cooldown = useCooldown();
  const status = useQuery({
    queryKey: ["auth", "verify", token],
    queryFn: () => fetchTokenStatus(`/auth/verify-email?token=${encodeURIComponent(token)}`),
    enabled: token.length > 0,
  });
  const resendForm = useZodForm(verifyResendSchema, { defaultValues: { email: initialEmail } });
  const changeForm = useZodForm(changeEmailSchema, {
    defaultValues: { currentEmail: initialEmail, nextEmail: "" },
  });
  const verify = useMutation({
    mutationFn: () => postVerify(token),
    onSuccess: () => setVerified(true),
    onError: (error) => apply(error),
  });
  const resend = useMutation({
    mutationFn: postResend,
    onSuccess: (result) => cooldown.start(result.retryAfterSeconds ?? 60),
    onError: (error) => apply(error),
  });
  const change = useMutation({
    mutationFn: (values: { currentEmail: string; nextEmail: string }) =>
      postChangeEmail(values.currentEmail, values.nextEmail),
    onSuccess: (result) => {
      resendForm.setValue("email", result.email);
      cooldown.start(result.retryAfterSeconds ?? 60);
      setBanner("emailUpdated");
    },
    onError: (error) => apply(error),
  });

  function apply(error: unknown) {
    const failure = readAuthFailure(error);
    if (failure.kind === "retry") {
      setRetry(failure.message || t("errors.retry"));
      return;
    }
    if (failure.kind === "banner") {
      if (failure.retryAfter) {
        cooldown.start(failure.retryAfter);
      }
      setBanner(failure.code);
    }
  }

  const busy = verify.isPending || resend.isPending || change.isPending;

  return (
    <AuthCard title={t("verifyTitle")} description={status.data?.email ? t("verifyMasked", { email: status.data.email }) : t("verifySummary")}>
      {!token && !initialEmail ? <EmptyState title={t("verifyEmpty")} description={t("verifyEmptyBody")} /> : null}
      {token && status.isPending ? <LoadingState /> : null}
      {token && status.isError ? <ErrorState message={t("errors.retry")} onRetry={() => void status.refetch()} /> : null}
      {status.data && status.data.status !== "valid" && !verified ? (
        <AuthNotice role="status" tone="info">{t(`token.${status.data.status}`)}</AuthNotice>
      ) : null}
      {verified ? <AuthNotice role="status" tone="success">{t("verified")}</AuthNotice> : null}
      {banner ? <AuthNotice role="status" tone="info">{t(`errors.${banner}`)}</AuthNotice> : null}
      {retry ? <ErrorState message={retry} onRetry={() => token && verify.mutate()} /> : null}
      {busy ? <LoadingState /> : null}
      {token && status.data?.status === "valid" && !verified ? (
        <Button type="button" className="w-full" disabled={busy} onClick={() => verify.mutate()}>
          {t("verify")}
        </Button>
      ) : null}
      <form className="space-y-3" onSubmit={resendForm.handleSubmit((values) => !busy && resend.mutate(values.email))} noValidate>
        <TextField id="resend-email" label={t("email")} type="email" autoComplete="email" error={resendForm.formState.errors.email?.message} {...resendForm.register("email")} />
        <Button type="submit" variant="outline" className="w-full" disabled={busy || cooldown.seconds > 0}>
          {cooldown.seconds > 0 ? t("resendWait", { seconds: cooldown.seconds }) : t("resend")}
        </Button>
      </form>
      <form className="space-y-3" onSubmit={changeForm.handleSubmit((values) => !busy && change.mutate(values))} noValidate>
        <TextField id="current-email" label={t("currentEmail")} type="email" error={changeForm.formState.errors.currentEmail?.message} {...changeForm.register("currentEmail")} />
        <TextField id="next-email" label={t("nextEmail")} type="email" error={changeForm.formState.errors.nextEmail?.message} {...changeForm.register("nextEmail")} />
        <Button type="submit" variant="outline" className="w-full" disabled={busy}>{t("changeEmail")}</Button>
      </form>
      <Link href="/login" className="text-sm underline-offset-4 hover:underline">{t("backToSignIn")}</Link>
    </AuthCard>
  );
}
