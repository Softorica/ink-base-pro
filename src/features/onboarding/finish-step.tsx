"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { postFinish } from "@/features/onboarding/api";
import { StepActions } from "@/features/onboarding/step-actions";
import { StepStatus } from "@/features/onboarding/step-status";
import { useDraft } from "@/features/onboarding/use-draft";
import { useSessionStore } from "@/stores/session-store";

export function FinishStep() {
  const t = useTranslations("onboarding");
  const router = useRouter();
  const queryClient = useQueryClient();
  const userId = useSessionStore((state) => state.userId);
  const selectWorkspace = useSessionStore((state) => state.selectWorkspace);
  const draft = useDraft();
  const mutation = useMutation({
    mutationFn: () => postFinish(userId),
    onSuccess: async (result) => {
      selectWorkspace({
        userId: result.userId,
        organizationId: result.organizationId,
        branchId: result.branchId,
        role: result.role,
      });
      await queryClient.invalidateQueries({ queryKey: ["memberships"] });
      toast(t("dashboardReady"));
      router.push("/dashboard");
    },
  });

  if (draft.isPending) {
    return <StepStatus pending error={null} onRetry={() => void draft.refetch()} />;
  }
  if (draft.isError || !draft.data) {
    return <StepStatus pending={false} error={draft.error} onRetry={() => void draft.refetch()} />;
  }

  const data = draft.data;
  const items = [
    { id: "ownership", done: Boolean(data.ownership), href: "/onboarding/ownership" },
    { id: "identity", done: Boolean(data.identity), href: "/onboarding/identity" },
    { id: "branch", done: data.branches.length > 0, href: "/onboarding/branch" },
    { id: "service", done: Boolean(data.service), href: "/onboarding/service" },
    { id: "team", done: data.teamReviewed, href: "/onboarding/team" },
    { id: "plan", done: Boolean(data.plan && data.plan.result !== "idle"), href: "/onboarding/plan" },
    { id: "profile", done: Boolean(data.profile), href: "/onboarding/profile" },
  ] as const;
  const required = items.filter((item) => item.id !== "team");
  const complete = required.filter((item) => item.done).length;
  const percent = Math.round((complete / required.length) * 100);
  const ready = required.every((item) => item.done);

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t("finishTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("percent", { percent })}</p>
      <StepStatus pending={mutation.isPending} error={mutation.error} onRetry={() => mutation.mutate()} />
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
            <Link href={item.href} className="underline-offset-4 hover:underline">{t(`check.${item.id}`)}</Link>
            <span>{item.done ? t("done") : t("missing")}</span>
          </li>
        ))}
      </ul>
      {data.plan && !data.plan.active ? <p className="text-sm text-muted-foreground">{t("notEntitled")}</p> : null}
      <StepActions
        pending={mutation.isPending || !ready}
        continueLabel={t("goDashboard")}
        onBack={() => router.push("/onboarding/profile")}
        onSave={() => toast(t("saved"))}
        onContinue={() => {
          if (!mutation.isPending && ready) {
            mutation.mutate();
          }
        }}
      />
    </section>
  );
}
