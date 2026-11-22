"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { saveSection } from "@/features/onboarding/api";
import { DraftGate } from "@/features/onboarding/draft-gate";
import { StepActions } from "@/features/onboarding/step-actions";
import { StepStatus, validationErrors } from "@/features/onboarding/step-status";
import { useRememberDraft } from "@/features/onboarding/use-draft";
import { formatMinor } from "@/lib/money";
import { parseMoneyInput } from "@/lib/money-input";
import { firstIssues } from "@/lib/zod-issues";
import { profileInputSchema, type OnboardingDraft, type ProfileInput } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function ProfileStep() {
  return <DraftGate>{(draft) => <ProfileForm draft={draft} />}</DraftGate>;
}

function ProfileForm({ draft }: { draft: OnboardingDraft }) {
  const t = useTranslations("onboarding");
  const forms = useTranslations("forms");
  const router = useRouter();
  const userId = useSessionStore((state) => state.userId);
  const remember = useRememberDraft();
  const studioName = draft.identity?.displayName ?? draft.ownership?.studioName ?? "";
  const [value, setValue] = useState<ProfileInput>(draft.profile ?? { slug: slugify(studioName), bio: "", published: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const mutation = useMutation({
    mutationFn: (input: { value: ProfileInput; destination: "stay" | "back" | "next" }) =>
      saveSection(userId, "profile", input.value, input.destination === "back" ? "plan" : input.destination === "stay" ? "profile" : "finish"),
    onSuccess: (next, input) => {
      remember(next);
      if (input.destination === "stay") {
        toast(input.value.published ? t("published") : t("saved"));
        return;
      }
      router.push(input.destination === "back" ? "/onboarding/plan" : "/onboarding/finish");
    },
    onError: (error) => {
      const fields = validationErrors(error);
      if (fields) {
        setErrors(fields);
      }
    },
  });

  function submit(destination: "stay" | "back" | "next", published = value.published) {
    if (mutation.isPending) {
      return;
    }
    const parsed = profileInputSchema.safeParse({ ...value, published });
    if (!parsed.success) {
      if (destination === "back") {
        router.push("/onboarding/plan");
        return;
      }
      setErrors(firstIssues(parsed.error));
      return;
    }
    setErrors({});
    setValue(parsed.data);
    mutation.mutate({ value: parsed.data, destination });
  }

  const price = parseMoneyInput(draft.service?.priceText || "0") ?? 0;
  const studio = draft.identity?.displayName || draft.ownership?.studioName || t("studioFallback");

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t("profileTitle")}</h1>
      <StepStatus pending={mutation.isPending} error={mutation.error} onRetry={() => submit("stay")} />
      <FormField id="slug" label={forms("slug")} error={errors.slug}>
        <Input id="slug" value={value.slug} onChange={(event) => setValue({ ...value, slug: event.target.value })} />
      </FormField>
      <FormField id="bio" label={forms("bio")} error={errors.bio}>
        <textarea id="bio" className="h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={value.bio} onChange={(event) => setValue({ ...value, bio: event.target.value })} />
      </FormField>
      <div className="flex gap-2">
        <Button type="button" variant={viewport === "desktop" ? "default" : "outline"} onClick={() => setViewport("desktop")}>{t("desktop")}</Button>
        <Button type="button" variant={viewport === "mobile" ? "default" : "outline"} onClick={() => setViewport("mobile")}>{t("mobile")}</Button>
      </div>
      <article className={viewport === "mobile" ? "mx-auto max-w-[360px] rounded-lg border border-border p-4" : "rounded-lg border border-border p-4"}>
        <h2 className="text-xl font-semibold">{studio}</h2>
        {value.bio ? <p className="mt-2 text-sm text-muted-foreground">{value.bio}</p> : null}
        {draft.service ? (
          <p className="mt-3 text-sm">{draft.service.name} · {formatMinor(price, "USD")}</p>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">{t("noService")}</p>
        )}
        <p className="mt-4 rounded-md bg-muted px-3 py-2 text-sm">{t("bookingCta")}</p>
      </article>
      <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => submit("stay", true)}>{t("publish")}</Button>
      <StepActions pending={mutation.isPending} onBack={() => submit("back")} onSave={() => submit("stay")} onContinue={() => submit("next")} />
    </section>
  );
}
