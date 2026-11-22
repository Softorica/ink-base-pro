"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { postSignup } from "@/features/auth/api";
import { AuthCard } from "@/features/auth/auth-card";
import { readAuthFailure } from "@/features/auth/auth-failure";
import { PasswordField } from "@/features/auth/password-field";
import { TextField } from "@/features/auth/text-field";
import { useZodForm } from "@/hooks/use-zod-form";
import { isAuthErrorCode, signupSchema, type SignupInput } from "@/schemas/auth";

export function SignupForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const plan = useSearchParams().get("plan");
  const [retry, setRetry] = useState<string | null>(null);
  const [pendingValues, setPendingValues] = useState<SignupInput | null>(null);
  const submitLock = useRef(false);
  const form = useZodForm(signupSchema, {
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", terms: false },
  });
  const mutation = useMutation({
    mutationFn: postSignup,
    onSuccess: (result) => {
      const params = new URLSearchParams({ email: result.email });
      if (plan) {
        params.set("plan", plan);
      }
      router.push(`/verify-email?${params.toString()}`);
    },
    onError: (error) => {
      const failure = readAuthFailure(error);
      if (failure.kind === "fields") {
        for (const [field, messages] of Object.entries(failure.fields)) {
          form.setError(field as keyof SignupInput, { message: messages[0] });
        }
        return;
      }
      if (failure.kind === "retry") {
        setRetry(failure.message || t("errors.retry"));
      }
    },
  });
  const termsError = form.formState.errors.terms?.message;
  const termsMessage = termsError ? (isAuthErrorCode(termsError) ? t(`errors.${termsError}`) : termsError) : null;

  function send(values: SignupInput) {
    setRetry(null);
    setPendingValues(values);
    mutation.mutate(values, {
      onSettled: () => {
        submitLock.current = false;
      },
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (submitLock.current || mutation.isPending) {
      event.preventDefault();
      return;
    }
    submitLock.current = true;
    void form.handleSubmit(send, () => {
      submitLock.current = false;
    })(event);
  }

  return (
    <AuthCard title={t("signupTitle")} description={t("signupSummary")}>
      {retry ? (
        <ErrorState
          message={retry}
          onRetry={() => {
            if (pendingValues && !submitLock.current && !mutation.isPending) {
              submitLock.current = true;
              send(pendingValues);
            }
          }}
        />
      ) : null}
      {mutation.isPending ? <LoadingState /> : null}
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <TextField id="name" label={t("fullName")} autoComplete="name" error={form.formState.errors.name?.message} {...form.register("name")} />
        <TextField id="email" label={t("workEmail")} type="email" autoComplete="email" error={form.formState.errors.email?.message} {...form.register("email")} />
        <PasswordField id="password" label={t("password")} autoComplete="new-password" error={form.formState.errors.password?.message} {...form.register("password")} />
        <PasswordField id="confirmPassword" label={t("confirmPassword")} autoComplete="new-password" error={form.formState.errors.confirmPassword?.message} {...form.register("confirmPassword")} />
        <div className="space-y-1.5">
          <label className="flex items-start gap-2 text-sm" htmlFor="terms">
            <input id="terms" type="checkbox" className="mt-0.5 size-4 accent-primary" aria-invalid={Boolean(termsMessage)} {...form.register("terms")} />
            <span>
              {t("termsLead")}{" "}
              <Link href="/terms" className="underline">{t("terms")}</Link>
              {" "}{t("and")}{" "}
              <Link href="/privacy" className="underline">{t("privacy")}</Link>
            </span>
          </label>
          {termsMessage ? <p className="text-sm text-destructive">{termsMessage}</p> : null}
        </div>
        <Button type="submit" className="w-full" disabled={mutation.isPending}>{t("createStudio")}</Button>
      </form>
      <Link href="/login" className="text-sm underline-offset-4 hover:underline">{t("haveAccount")}</Link>
    </AuthCard>
  );
}
