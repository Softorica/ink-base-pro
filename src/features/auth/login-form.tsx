"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { DevSignIn } from "@/components/dev/dev-sign-in";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthNotice } from "@/features/auth/auth-notice";
import { readAuthFailure } from "@/features/auth/auth-failure";
import { postLogin } from "@/features/auth/api";
import { PasswordField } from "@/features/auth/password-field";
import { REMEMBER_DEVICE_KEY, safeNext } from "@/features/auth/safe-next";
import { TextField } from "@/features/auth/text-field";
import { useEnterWorkspace } from "@/features/auth/use-enter-workspace";
import { useZodForm } from "@/hooks/use-zod-form";
import { loginSchema, type LoginInput, type LoginResult } from "@/schemas/auth";

export function LoginForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const searchParams = useSearchParams();
  const enter = useEnterWorkspace();
  const next = searchParams.get("next");
  const reason = searchParams.get("reason");
  const [banner, setBanner] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [retry, setRetry] = useState<string | null>(null);
  const [pendingValues, setPendingValues] = useState<LoginInput | null>(null);
  const submitLock = useRef(false);
  const form = useZodForm(loginSchema, {
    defaultValues: { email: "", password: "", rememberDevice: false },
  });
  const mutation = useMutation({
    mutationFn: postLogin,
    onSuccess: (result, values) => finish(result, values.rememberDevice, values.email),
    onError: (error) => {
      const failure = readAuthFailure(error);
      if (failure.kind === "denied") {
        setDenied(true);
        return;
      }
      if (failure.kind === "fields") {
        for (const [field, messages] of Object.entries(failure.fields)) {
          form.setError(field as keyof LoginInput, { message: messages[0] });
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

  useEffect(() => {
    const remembered = window.sessionStorage.getItem(REMEMBER_DEVICE_KEY);
    if (remembered) {
      form.setValue("email", remembered);
      form.setValue("rememberDevice", true);
    }
  }, [form]);

  function finish(result: LoginResult, rememberDevice: boolean, email: string) {
    if (rememberDevice) {
      window.sessionStorage.setItem(REMEMBER_DEVICE_KEY, email);
    } else {
      window.sessionStorage.removeItem(REMEMBER_DEVICE_KEY);
    }
    const destination = next ? encodeURIComponent(safeNext(next)) : "";
    if (result.status === "mfa") {
      router.push(`/two-factor?challenge=${result.challengeId}&next=${destination}`);
      return;
    }
    if (result.status === "unverified") {
      router.push(`/verify-email?email=${encodeURIComponent(result.email)}&next=${destination}`);
      return;
    }
    if (result.status === "authenticated") {
      toast(t("signedIn"));
    }
    enter(result, next);
  }

  function send(values: LoginInput) {
    setBanner(null);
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

  if (denied) {
    return <PermissionDenied />;
  }

  return (
    <AuthCard title={t("loginTitle")} description={t("loginSummary")}>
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
      <DevSignIn />
      {reason === "expired" ? <AuthNotice role="status" tone="info">{t("sessionExpired")}</AuthNotice> : null}
      {reason === "signed-out" ? <AuthNotice role="status" tone="success">{t("signedOut")}</AuthNotice> : null}
      {banner ? <AuthNotice role="alert" tone="danger">{t(`errors.${banner}`)}</AuthNotice> : null}
      {mutation.isPending ? <LoadingState /> : null}
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <TextField
          id="email"
          label={t("email")}
          type="email"
          autoComplete="email"
          icon={<Mail aria-hidden="true" className="size-4" />}
          error={form.formState.errors.email?.message}
          {...form.register("email")}
        />
        <PasswordField
          id="password"
          label={t("password")}
          autoComplete="current-password"
          labelAction={
            <Link href="/forgot-password" className="text-xs text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring">
              {t("forgot")}
            </Link>
          }
          error={form.formState.errors.password?.message}
          {...form.register("password")}
        />
        <label className="flex items-center gap-2 rounded-lg px-1 py-1 text-sm">
          <input type="checkbox" className="size-4 rounded border-border accent-primary" {...form.register("rememberDevice")} />
          {t("rememberDevice")}
        </label>
        <Button
          type="submit"
          className="h-11 w-full rounded-xl bg-[linear-gradient(90deg,#2dd4bf,#007d88)] text-white shadow-md hover:brightness-110"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
          {t("signIn")}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/signup" className="font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring">
          {t("createStudio")}
        </Link>
      </p>
    </AuthCard>
  );
}
