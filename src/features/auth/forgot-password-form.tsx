"use client";

import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { postForgot } from "@/features/auth/api";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthNotice } from "@/features/auth/auth-notice";
import { readAuthFailure } from "@/features/auth/auth-failure";
import { TextField } from "@/features/auth/text-field";
import { useZodForm } from "@/hooks/use-zod-form";
import { forgotSchema } from "@/schemas/auth";

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const [done, setDone] = useState(false);
  const [retry, setRetry] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const form = useZodForm(forgotSchema, { defaultValues: { email: "" } });
  const mutation = useMutation({
    mutationFn: (value: string) => postForgot(value),
    onSuccess: () => setDone(true),
    onError: (error) => {
      const failure = readAuthFailure(error);
      if (failure.kind === "retry") {
        setRetry(failure.message || t("errors.retry"));
        return;
      }
      setDone(true);
    },
  });

  function submit(values: { email: string }) {
    if (mutation.isPending) {
      return;
    }
    setRetry(null);
    setEmail(values.email);
    mutation.mutate(values.email);
  }

  return (
    <AuthCard title={t("forgotTitle")} description={t("forgotSummary")}>
      {done ? <AuthNotice role="status" tone="success">{t("forgotSent")}</AuthNotice> : null}
      {retry ? <ErrorState message={retry} onRetry={() => email && submit({ email })} /> : null}
      {mutation.isPending ? <LoadingState /> : null}
      {done ? null : (
        <form className="space-y-4" onSubmit={form.handleSubmit(submit)} noValidate>
          <TextField id="email" label={t("email")} type="email" autoComplete="email" error={form.formState.errors.email?.message} {...form.register("email")} />
          <Button type="submit" className="w-full" disabled={mutation.isPending}>{t("sendReset")}</Button>
        </form>
      )}
      <Link href="/login" className="text-sm underline-offset-4 hover:underline">{t("backToSignIn")}</Link>
    </AuthCard>
  );
}
