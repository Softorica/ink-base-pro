"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { saveSection } from "@/features/onboarding/api";
import { DraftGate } from "@/features/onboarding/draft-gate";
import { StepActions } from "@/features/onboarding/step-actions";
import { StepStatus, validationErrors } from "@/features/onboarding/step-status";
import { useRememberDraft } from "@/features/onboarding/use-draft";
import { firstIssues } from "@/lib/zod-issues";
import { ownershipSchema, type OnboardingDraft, type OwnershipInput } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

export function OwnershipStep() {
  return <DraftGate>{(draft) => <OwnershipForm draft={draft} />}</DraftGate>;
}

function OwnershipForm({ draft }: { draft: OnboardingDraft }) {
  const t = useTranslations("onboarding");
  const router = useRouter();
  const userId = useSessionStore((state) => state.userId);
  const remember = useRememberDraft();
  const [value, setValue] = useState<OwnershipInput>(draft.ownership ?? { ownerType: "individual", studioName: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({
    mutationFn: (input: { value: OwnershipInput; stay: boolean }) =>
      saveSection(userId, "ownership", input.value, input.stay ? "ownership" : "identity"),
    onSuccess: (next, input) => {
      remember(next);
      if (input.stay) {
        toast(t("saved"));
        return;
      }
      router.push("/onboarding/identity");
    },
    onError: (error) => {
      const fields = validationErrors(error);
      if (fields) {
        setErrors(fields);
      }
    },
  });

  function submit(stay: boolean) {
    if (mutation.isPending) {
      return;
    }
    const parsed = ownershipSchema.safeParse(value);
    if (!parsed.success) {
      setErrors(firstIssues(parsed.error));
      return;
    }
    setErrors({});
    mutation.mutate({ value: parsed.data, stay });
  }

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t("ownershipTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("ownershipBody")}</p>
      <StepStatus pending={mutation.isPending} error={mutation.error} onRetry={() => submit(false)} />
      <div className="grid gap-3 sm:grid-cols-2">
        <TypeCard selected={value.ownerType === "individual"} title={t("individual")} body={t("individualBody")} onSelect={() => setValue({ ...value, ownerType: "individual" })} />
        <TypeCard selected={value.ownerType === "business"} title={t("business")} body={t("businessBody")} onSelect={() => setValue({ ...value, ownerType: "business" })} />
      </div>
      <FormField id="studio-name" label={t("studioName")} error={errors.studioName}>
        <Input id="studio-name" value={value.studioName} aria-invalid={Boolean(errors.studioName)} onChange={(event) => setValue({ ...value, studioName: event.target.value })} />
      </FormField>
      <p className="text-sm text-muted-foreground">{t("noProof")}</p>
      <StepActions pending={mutation.isPending} showBack={false} onSave={() => submit(true)} onContinue={() => submit(false)} />
    </section>
  );
}

function TypeCard({ selected, title, body, onSelect }: { selected: boolean; title: string; body: string; onSelect: () => void }) {
  return (
    <button type="button" aria-pressed={selected} className={selected ? "rounded-lg border border-primary bg-accent p-3 text-left" : "rounded-lg border border-border p-3 text-left"} onClick={onSelect}>
      <span className="block font-medium">{title}</span>
      <span className="mt-1 block text-sm text-muted-foreground">{body}</span>
    </button>
  );
}
