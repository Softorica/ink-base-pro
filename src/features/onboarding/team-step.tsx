"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { saveSection } from "@/features/onboarding/api";
import { DraftGate } from "@/features/onboarding/draft-gate";
import { StepActions } from "@/features/onboarding/step-actions";
import { StepStatus, validationErrors } from "@/features/onboarding/step-status";
import { useRememberDraft } from "@/features/onboarding/use-draft";
import { InviteFields } from "@/features/team/invite-fields";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { firstIssues } from "@/lib/zod-issues";
import { inviteInputSchema, type InviteInput, type OnboardingDraft } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

const blank = (branchId: string): InviteInput => ({
  id: `inv_${crypto.randomUUID()}`,
  email: "",
  role: "artist",
  branchId,
});

export function TeamStep() {
  return <DraftGate>{(draft) => <TeamForm draft={draft} />}</DraftGate>;
}

function TeamForm({ draft }: { draft: OnboardingDraft }) {
  const t = useTranslations("onboarding");
  const router = useRouter();
  const userId = useSessionStore((state) => state.userId);
  const remember = useRememberDraft();
  const [invites, setInvites] = useState<InviteInput[]>(draft.invites);
  const [editing, setEditing] = useState<InviteInput>(blank(draft.branches[0]?.id ?? ""));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({
    mutationFn: (input: { invites: InviteInput[]; destination: "stay" | "back" | "next" }) =>
      saveSection(
        userId,
        "invites",
        input.invites,
        input.destination === "back" ? "service" : input.destination === "stay" ? "team" : "plan",
      ),
    onSuccess: (next, input) => {
      remember(next);
      if (input.destination === "stay") {
        toast(t("saved"));
        return;
      }
      router.push(input.destination === "back" ? "/onboarding/service" : "/onboarding/plan");
    },
    onError: (error) => {
      const fields = validationErrors(error);
      if (fields) {
        setErrors(fields);
      }
    },
  });
  const skip = useMutation({
    mutationFn: () => saveSection(userId, "team", { reviewed: true }, "plan"),
    onSuccess: (next) => {
      remember(next);
      router.push("/onboarding/plan");
    },
  });

  function addInvite() {
    const parsed = inviteInputSchema.safeParse(editing);
    if (!parsed.success) {
      setErrors(firstIssues(parsed.error));
      return;
    }
    if (invites.some((item) => item.email.toLowerCase() === parsed.data.email.toLowerCase())) {
      setErrors({ email: "unique" });
      return;
    }
    setErrors({});
    setInvites((current) => [...current, parsed.data]);
    setEditing(blank(draft.branches[0]?.id ?? ""));
  }

  function submit(destination: "stay" | "back" | "next") {
    if (mutation.isPending || skip.isPending) {
      return;
    }
    if (destination === "back" && invites.length === 0) {
      router.push("/onboarding/service");
      return;
    }
    mutation.mutate({ invites, destination });
  }

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t("teamTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("teamBody")}</p>
      <StepStatus pending={mutation.isPending || skip.isPending} error={mutation.error ?? skip.error} onRetry={() => submit("next")} />
      {invites.length === 0 ? <EmptyState title={t("teamEmpty")} description={t("teamEmptyBody")} /> : null}
      <ul className="space-y-2">
        {invites.map((invite) => (
          <li key={invite.id} className="flex items-center justify-between gap-2 text-sm">
            <span>{invite.email} · {ROLE_LABELS[invite.role]}</span>
            <button type="button" className="underline-offset-4 hover:underline" onClick={() => setInvites((current) => current.filter((item) => item.id !== invite.id))}>
              {t("remove")}
            </button>
          </li>
        ))}
      </ul>
      <InviteFields value={editing} errors={errors} branches={draft.branches} onChange={setEditing} />
      <Button type="button" variant="outline" disabled={mutation.isPending} onClick={addInvite}>{t("addInvite")}</Button>
      <StepActions
        pending={mutation.isPending || skip.isPending}
        continueLabel={invites.length === 0 ? t("skip") : undefined}
        onBack={() => submit("back")}
        onSave={() => submit("stay")}
        onContinue={() => (invites.length === 0 ? skip.mutate() : submit("next"))}
      />
    </section>
  );
}
