"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { postMfa } from "@/features/auth/api";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthNotice } from "@/features/auth/auth-notice";
import { readAuthFailure } from "@/features/auth/auth-failure";
import { TextField } from "@/features/auth/text-field";
import { useEnterWorkspace } from "@/features/auth/use-enter-workspace";
import { useZodForm } from "@/hooks/use-zod-form";
import { recoverySchema, totpSchema, type LoginResult } from "@/schemas/auth";

export function TwoFactorForm() {
  const t = useTranslations("auth");
  const params = useSearchParams();
  const challengeId = params.get("challenge") ?? "";
  const next = params.get("next");
  const enter = useEnterWorkspace();
  const [recovery, setRecovery] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [retry, setRetry] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const totp = useZodForm(totpSchema, { defaultValues: { challengeId, code: "" } });
  const recoveryForm = useZodForm(recoverySchema, { defaultValues: { challengeId, code: "" } });
  const mutation = useMutation({
    mutationFn: postMfa,
    onSuccess: (result: LoginResult) => {
      if (result.status !== "authenticated" && result.status !== "needs_organization") {
        setBanner("needs_organization");
        return;
      }
      if (result.status === "authenticated") {
        toast(t("signedIn"));
      }
      enter(result, next);
    },
    onError: (error) => {
      const failure = readAuthFailure(error);
      if (failure.kind === "denied") {
        setDenied(true);
        return;
      }
      if (failure.kind === "fields") {
        const message = failure.fields.code?.[0];
        if (recovery) {
          recoveryForm.setError("code", { message });
        } else {
          totp.setError("code", { message });
        }
        return;
      }
      if (failure.kind === "retry") {
        setRetry(failure.message || t("errors.retry"));
        return;
      }
      setBanner(failure.code);
    },
  });

  function submit(value: string) {
    if (mutation.isPending || !challengeId) {
      return;
    }
    setBanner(null);
    setRetry(null);
    setCode(value);
    mutation.mutate({ challengeId, code: value, recovery });
  }

  if (!challengeId) {
    return (
      <AuthCard title={t("mfaTitle")}>
        <EmptyState title={t("mfaEmpty")} description={t("mfaEmptyBody")} />
        <Link href="/login" className="text-sm underline-offset-4 hover:underline">{t("backToSignIn")}</Link>
      </AuthCard>
    );
  }
  if (denied) {
    return <PermissionDenied />;
  }

  return (
    <AuthCard title={t("mfaTitle")} description={recovery ? t("recoverySummary") : t("mfaSummary")}>
      {banner ? <AuthNotice role="alert" tone="danger">{t(`errors.${banner}`)}</AuthNotice> : null}
      {retry ? <ErrorState message={retry} onRetry={() => submit(code)} /> : null}
      {mutation.isPending ? <LoadingState /> : null}
      {recovery ? (
        <form className="space-y-4" onSubmit={recoveryForm.handleSubmit((values) => submit(values.code))} noValidate>
          <TextField id="recovery" label={t("recoveryCode")} autoComplete="off" error={recoveryForm.formState.errors.code?.message} {...recoveryForm.register("code")} />
          <Button type="submit" className="w-full" disabled={mutation.isPending}>{t("verify")}</Button>
        </form>
      ) : (
        <form className="space-y-4" onSubmit={totp.handleSubmit((values) => submit(values.code))} noValidate>
          <TextField id="totp" label={t("totp")} inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="nums text-center text-2xl tracking-[0.4em]" error={totp.formState.errors.code?.message} {...totp.register("code")} />
          <Button type="submit" className="w-full" disabled={mutation.isPending}>{t("verify")}</Button>
        </form>
      )}
      <button type="button" className="text-sm underline-offset-4 hover:underline" onClick={() => setRecovery((current) => !current)}>
        {recovery ? t("useTotp") : t("useRecovery")}
      </button>
      <Link href="/login" className="text-sm underline-offset-4 hover:underline">{t("backToSignIn")}</Link>
    </AuthCard>
  );
}
