"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { fetchTemplates, saveSection } from "@/features/onboarding/api";
import { DraftGate } from "@/features/onboarding/draft-gate";
import { ServiceFields, type ServiceTemplateOption } from "@/features/services/service-fields";
import { StepActions } from "@/features/onboarding/step-actions";
import { StepStatus, validationErrors } from "@/features/onboarding/step-status";
import { useRememberDraft } from "@/features/onboarding/use-draft";
import { firstIssues } from "@/lib/zod-issues";
import { serviceInputSchema, type OnboardingDraft, type ServiceInput } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

const empty: ServiceInput = {
  templateId: "",
  name: "",
  pricingMode: "fixed",
  durationText: "",
  priceText: "",
  depositText: "",
};

export function ServiceStep() {
  const templates = useQuery({ queryKey: ["service-templates"], queryFn: fetchTemplates });
  return (
    <DraftGate pending={templates.isPending} error={templates.error} onRetry={() => void templates.refetch()}>
      {(draft) => <ServiceForm draft={draft} templates={templates.data ?? []} />}
    </DraftGate>
  );
}

function ServiceForm({ draft, templates }: { draft: OnboardingDraft; templates: ServiceTemplateOption[] }) {
  const t = useTranslations("onboarding");
  const router = useRouter();
  const userId = useSessionStore((state) => state.userId);
  const remember = useRememberDraft();
  const [value, setValue] = useState<ServiceInput>(draft.service ?? empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({
    mutationFn: (input: { value: ServiceInput; destination: "stay" | "back" | "next" }) =>
      saveSection(userId, "service", input.value, input.destination === "back" ? "branch" : input.destination === "stay" ? "service" : "team"),
    onSuccess: (next, input) => {
      remember(next);
      if (input.destination === "stay") {
        toast(t("saved"));
        return;
      }
      router.push(input.destination === "back" ? "/onboarding/branch" : "/onboarding/team");
    },
    onError: (error) => {
      const fields = validationErrors(error);
      if (fields) {
        setErrors(fields);
      }
    },
  });

  function submit(destination: "stay" | "back" | "next") {
    if (mutation.isPending) {
      return;
    }
    const parsed = serviceInputSchema.safeParse(value);
    if (!parsed.success) {
      if (destination === "back") {
        router.push("/onboarding/branch");
        return;
      }
      setErrors(firstIssues(parsed.error));
      return;
    }
    setErrors({});
    mutation.mutate({ value: parsed.data, destination });
  }

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t("serviceTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("serviceBody")}</p>
      <StepStatus pending={mutation.isPending} error={mutation.error} onRetry={() => submit("next")} />
      <ServiceFields value={value} errors={errors} templates={templates} onChange={setValue} />
      <StepActions pending={mutation.isPending} onBack={() => submit("back")} onSave={() => submit("stay")} onContinue={() => submit("next")} />
    </section>
  );
}
