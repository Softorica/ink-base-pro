"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { toast } from "sonner";

import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DraftGate } from "@/features/onboarding/draft-gate";
import { postCheckout, postWebhook, saveSection } from "@/features/onboarding/api";
import { StepActions } from "@/features/onboarding/step-actions";
import { StepStatus, validationErrors } from "@/features/onboarding/step-status";
import { useRememberDraft } from "@/features/onboarding/use-draft";
import { apiRequest } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import { planSchema, type Plan } from "@/schemas/plan";
import type { OnboardingDraft } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

export function PlanStep() {
  const plans = useQuery({
    queryKey: ["plans"],
    queryFn: () => apiRequest<unknown>("/plans").then((result) => z.array(planSchema).parse(result.data)),
  });
  return (
    <DraftGate pending={plans.isPending} error={plans.error} onRetry={() => void plans.refetch()}>
      {(draft) => <PlanForm draft={draft} plans={plans.data ?? []} />}
    </DraftGate>
  );
}

function PlanForm({ draft, plans }: { draft: OnboardingDraft; plans: Plan[] }) {
  const t = useTranslations("onboarding");
  const forms = useTranslations("forms");
  const fieldErrors = useTranslations("forms.errors");
  const router = useRouter();
  const userId = useSessionStore((state) => state.userId);
  const remember = useRememberDraft();
  const [planId, setPlanId] = useState(draft.plan?.planId ?? "");
  const [billingEmail, setBillingEmail] = useState(draft.plan?.billingEmail ?? draft.identity?.email ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const checkout = useMutation({
    mutationFn: (action: "trial" | "checkout") => postCheckout(userId, planId, billingEmail, action),
    onSuccess: (next) => {
      remember(next);
      toast(t("checkoutReturned"));
    },
    onError: (error) => {
      const fields = validationErrors(error);
      if (fields) {
        setErrors(fields);
      }
    },
  });
  const webhook = useMutation({
    mutationFn: () => postWebhook(userId),
    onSuccess: (next) => {
      remember(next);
      toast(t("planActive"));
    },
  });
  const advance = useMutation({
    mutationFn: () => saveSection(userId, "step", { reviewed: true }, "profile"),
    onSuccess: (next) => {
      remember(next);
      router.push("/onboarding/profile");
    },
  });

  function start(action: "trial" | "checkout") {
    if (checkout.isPending) {
      return;
    }
    if (!planId) {
      setErrors({ planId: "required" });
      return;
    }
    if (!billingEmail.includes("@")) {
      setErrors({ billingEmail: "email" });
      return;
    }
    setErrors({});
    checkout.mutate(action);
  }

  const current = draft.plan;

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t("planTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("planBody")}</p>
      <StepStatus pending={checkout.isPending || webhook.isPending || advance.isPending} error={checkout.error ?? webhook.error ?? advance.error} onRetry={() => start("checkout")} />
      <div className="grid gap-3 sm:grid-cols-3">
        {plans.map((plan) => (
          <button key={plan.id} type="button" aria-pressed={planId === plan.id} className={planId === plan.id ? "rounded-lg border border-primary p-3 text-left" : "rounded-lg border border-border p-3 text-left"} onClick={() => setPlanId(plan.id)}>
            <span className="block font-medium">{plan.name}</span>
            <span className="mt-1 block text-sm">{formatMinor(plan.monthlyPriceCents, plan.currency)} / {t("month")}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{t("planMeta", { seats: plan.seats, branches: plan.branches, days: plan.trialDays })}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{t("samplePrice")}</span>
          </button>
        ))}
      </div>
      {errors.planId ? <p className="text-sm text-destructive">{fieldErrors(errors.planId === "seats" || errors.planId === "branchLimit" ? errors.planId : "required")}</p> : null}
      <FormField id="billing-email" label={forms("billingEmail")} error={errors.billingEmail}>
        <Input id="billing-email" type="email" value={billingEmail} onChange={(event) => setBillingEmail(event.target.value)} />
      </FormField>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" variant="outline" disabled={checkout.isPending} onClick={() => start("trial")}>{t("startTrial")}</Button>
        <Button type="button" disabled={checkout.isPending} onClick={() => start("checkout")}>{t("checkoutAction")}</Button>
      </div>
      <CheckoutResult plan={current} pending={webhook.isPending} onWebhook={() => webhook.mutate()} />
      <StepActions
        pending={checkout.isPending || webhook.isPending || advance.isPending}
        onBack={() => router.push("/onboarding/team")}
        onSave={() => {
          if (current && current.result !== "idle") {
            toast(t("saved"));
            return;
          }
          start(current?.action ?? "trial");
        }}
        onContinue={() => {
          if (advance.isPending) {
            return;
          }
          if (!current || current.result === "idle") {
            setErrors({ planId: "required" });
            return;
          }
          advance.mutate();
        }}
      />
    </section>
  );
}

function CheckoutResult({
  plan,
  pending,
  onWebhook,
}: {
  plan: OnboardingDraft["plan"];
  pending: boolean;
  onWebhook: () => void;
}) {
  const t = useTranslations("onboarding");
  if (!plan || plan.result === "idle") {
    return null;
  }
  return (
    <div className="rounded-lg border border-border p-3 text-sm" role="status">
      <p>{t(`checkout.${plan.result}`)}</p>
      <p className="mt-1 text-muted-foreground">{plan.active ? t("entitled") : t("notEntitled")}</p>
      {plan.result === "success" && !plan.active ? (
        <Button type="button" className="mt-3" disabled={pending} onClick={onWebhook}>{t("applyWebhook")}</Button>
      ) : null}
    </div>
  );
}
