"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { BranchFields } from "@/features/branches/branch-fields";
import { saveSection } from "@/features/onboarding/api";
import { DraftGate } from "@/features/onboarding/draft-gate";
import { StepActions } from "@/features/onboarding/step-actions";
import { StepStatus, validationErrors } from "@/features/onboarding/step-status";
import { useRememberDraft } from "@/features/onboarding/use-draft";
import { firstIssues } from "@/lib/zod-issues";
import { defaultHours } from "@/schemas/branch";
import { branchInputSchema, type BranchInput, type IdentityInput, type OnboardingDraft } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

function blankBranch(identity: IdentityInput | null): BranchInput {
  return {
    id: `br_${crypto.randomUUID()}`,
    name: identity?.displayName ?? "",
    line1: identity?.line1 ?? "",
    city: identity?.city ?? "",
    region: identity?.region ?? "",
    postalCode: identity?.postalCode ?? "",
    timezone: identity?.timezone ?? "",
    appointmentPolicy: "",
    hours: defaultHours(),
  };
}

export function BranchStep() {
  return <DraftGate>{(draft) => <BranchForm draft={draft} />}</DraftGate>;
}

function BranchForm({ draft }: { draft: OnboardingDraft }) {
  const t = useTranslations("onboarding");
  const router = useRouter();
  const userId = useSessionStore((state) => state.userId);
  const remember = useRememberDraft();
  const [saved, setSaved] = useState<BranchInput[]>(draft.branches);
  const [editing, setEditing] = useState<BranchInput>(draft.branches[0] ?? blankBranch(draft.identity));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({
    mutationFn: (input: { branches: BranchInput[]; destination: "stay" | "back" | "next" }) =>
      saveSection(
        userId,
        "branches",
        input.branches,
        input.destination === "back" ? "identity" : input.destination === "stay" ? "branch" : "service",
      ),
    onSuccess: (next, input) => {
      remember(next);
      if (input.destination === "stay") {
        toast(t("saved"));
        return;
      }
      router.push(input.destination === "back" ? "/onboarding/identity" : "/onboarding/service");
    },
    onError: (error) => {
      const fields = validationErrors(error);
      if (fields) {
        setErrors(fields);
      }
    },
  });

  function parsedEditing() {
    const parsed = branchInputSchema.safeParse(editing);
    if (!parsed.success) {
      setErrors(firstIssues(parsed.error));
      return null;
    }
    const names = new Set(saved.filter((item) => item.id !== parsed.data.id).map((item) => item.name.toLowerCase()));
    if (names.has(parsed.data.name.toLowerCase())) {
      setErrors({ name: "unique" });
      return null;
    }
    setErrors({});
    return parsed.data;
  }

  function collection(current: BranchInput) {
    const rest = saved.filter((item) => item.id !== current.id);
    return [...rest, current];
  }

  function submit(destination: "stay" | "back" | "next") {
    if (mutation.isPending) {
      return;
    }
    const current = parsedEditing();
    if (!current) {
      if (destination === "back" && saved.length > 0) {
        mutation.mutate({ branches: saved, destination });
        return;
      }
      if (destination === "back") {
        router.push("/onboarding/identity");
      }
      return;
    }
    const branches = collection(current);
    setSaved(branches);
    mutation.mutate({ branches, destination });
  }

  function addAnother() {
    const current = parsedEditing();
    if (!current) {
      return;
    }
    const branches = collection(current);
    setSaved(branches);
    setEditing(blankBranch(draft.identity));
  }

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t("branchTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("branchBody")}</p>
      <StepStatus pending={mutation.isPending} error={mutation.error} onRetry={() => submit("next")} />
      {saved.length > 0 ? (
        <ul className="space-y-2">
          {saved.map((branch) => (
            <li key={branch.id}>
              <button type="button" className="text-sm underline-offset-4 hover:underline" onClick={() => setEditing(branch)}>
                {branch.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <BranchFields idPrefix="branch" value={editing} errors={errors} onChange={setEditing} />
      <Button type="button" variant="outline" disabled={mutation.isPending} onClick={addAnother}>
        {t("addBranch")}
      </Button>
      <StepActions pending={mutation.isPending} onBack={() => submit("back")} onSave={() => submit("stay")} onContinue={() => submit("next")} />
    </section>
  );
}
