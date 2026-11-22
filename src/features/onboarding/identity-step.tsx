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
import { US_STATE_CODES } from "@/lib/constants/us-states";
import { US_TIMEZONES } from "@/lib/constants/us-timezones";
import { firstIssues } from "@/lib/zod-issues";
import { identitySchema, type IdentityInput, type OnboardingDraft } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

const control =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

const empty: IdentityInput = {
  displayName: "",
  legalName: "",
  email: "",
  phone: "",
  website: "",
  line1: "",
  city: "",
  region: "",
  postalCode: "",
  timezone: "",
  logoName: "",
};

export function IdentityStep() {
  return <DraftGate>{(draft) => <IdentityForm draft={draft} />}</DraftGate>;
}

function IdentityForm({ draft }: { draft: OnboardingDraft }) {
  const t = useTranslations("onboarding");
  const forms = useTranslations("forms");
  const router = useRouter();
  const userId = useSessionStore((state) => state.userId);
  const remember = useRememberDraft();
  const [value, setValue] = useState<IdentityInput>(draft.identity ?? { ...empty, displayName: draft.ownership?.studioName ?? "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({
    mutationFn: (input: { value: IdentityInput; destination: "stay" | "back" | "next" }) =>
      saveSection(userId, "identity", input.value, input.destination === "back" ? "ownership" : input.destination === "stay" ? "identity" : "branch"),
    onSuccess: (next, input) => {
      remember(next);
      if (input.destination === "stay") {
        toast(t("saved"));
        return;
      }
      router.push(input.destination === "back" ? "/onboarding/ownership" : "/onboarding/branch");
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
    const parsed = identitySchema.safeParse(value);
    if (!parsed.success) {
      if (destination === "back") {
        router.push("/onboarding/ownership");
        return;
      }
      setErrors(firstIssues(parsed.error));
      return;
    }
    setErrors({});
    mutation.mutate({ value: parsed.data, destination });
  }

  function set<K extends keyof IdentityInput>(key: K, next: IdentityInput[K]) {
    setValue((current) => ({ ...current, [key]: next }));
  }

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t("identityTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("noProof")}</p>
      <StepStatus pending={mutation.isPending} error={mutation.error} onRetry={() => submit("next")} />
      <FormField id="display-name" label={forms("displayName")} error={errors.displayName}>
        <Input id="display-name" value={value.displayName} onChange={(event) => set("displayName", event.target.value)} />
      </FormField>
      <FormField id="legal-name" label={forms("legalName")} error={errors.legalName}>
        <Input id="legal-name" value={value.legalName} onChange={(event) => set("legalName", event.target.value)} />
      </FormField>
      <FormField id="contact-email" label={forms("email")} error={errors.email}>
        <Input id="contact-email" type="email" autoComplete="email" value={value.email} onChange={(event) => set("email", event.target.value)} />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="phone" label={forms("phone")} error={errors.phone}>
          <Input id="phone" value={value.phone} onChange={(event) => set("phone", event.target.value)} />
        </FormField>
        <FormField id="website" label={forms("website")} error={errors.website}>
          <Input id="website" value={value.website} placeholder="https://" onChange={(event) => set("website", event.target.value)} />
        </FormField>
      </div>
      <FormField id="address" label={forms("line1")} error={errors.line1}>
        <Input id="address" value={value.line1} onChange={(event) => set("line1", event.target.value)} />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField id="city" label={forms("city")} error={errors.city}>
          <Input id="city" value={value.city} onChange={(event) => set("city", event.target.value)} />
        </FormField>
        <FormField id="region" label={forms("state")} error={errors.region}>
          <select id="region" className={control} value={value.region} onChange={(event) => set("region", event.target.value)}>
            <option value="">{forms("choose")}</option>
            {US_STATE_CODES.map((code) => <option key={code} value={code}>{code}</option>)}
          </select>
        </FormField>
        <FormField id="zip" label={forms("zip")} error={errors.postalCode}>
          <Input id="zip" value={value.postalCode} onChange={(event) => set("postalCode", event.target.value)} />
        </FormField>
      </div>
      <FormField id="timezone" label={forms("timezone")} error={errors.timezone}>
        <select id="timezone" className={control} value={value.timezone} onChange={(event) => set("timezone", event.target.value)}>
          <option value="">{forms("choose")}</option>
          {US_TIMEZONES.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
        </select>
      </FormField>
      <FormField id="logo" label={forms("logo")} error={errors.logoName}>
        <Input
          id="logo"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) {
              return;
            }
            if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
              setErrors((current) => ({ ...current, logoName: "logo" }));
              return;
            }
            set("logoName", file.name);
          }}
        />
      </FormField>
      {value.logoName ? <p className="text-sm text-muted-foreground">{value.logoName}</p> : null}
      <StepActions pending={mutation.isPending} onBack={() => submit("back")} onSave={() => submit("stay")} onContinue={() => submit("next")} />
    </section>
  );
}
