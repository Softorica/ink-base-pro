"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/features/auth/auth-card";
import { isUsableMembership, selectionOf } from "@/features/auth/membership-rules";
import { safeNext } from "@/features/auth/safe-next";
import { useMemberships } from "@/features/auth/use-memberships";
import { useSignOut } from "@/features/auth/use-sign-out";
import { ApiError } from "@/lib/api/client";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { homeFor } from "@/lib/home";
import type { WorkspaceMembership } from "@/schemas/workspace";
import { useSessionStore } from "@/stores/session-store";

export function WorkspacePicker() {
  const t = useTranslations("auth");
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const userId = useSessionStore((state) => state.userId);
  const selectWorkspace = useSessionStore((state) => state.selectWorkspace);
  const signOut = useSignOut();
  const memberships = useMemberships(userId);
  const records = memberships.data ?? [];
  const usable = records.filter(isUsableMembership);
  const skip = memberships.isSuccess && (records.length === 0 || (usable.length === 1 && records.length === 1));

  useEffect(() => {
    const rows = memberships.data;
    if (!rows) {
      return;
    }
    if (rows.length === 0) {
      router.replace("/onboarding");
      return;
    }
    const open = rows.filter(isUsableMembership);
    const only = open.length === 1 && rows.length === 1 ? open[0] : undefined;
    if (!only) {
      return;
    }
    selectWorkspace(selectionOf(only));
    router.replace(next ? safeNext(next) : homeFor(only.role));
  }, [memberships.data, next, router, selectWorkspace]);

  function choose(membership: WorkspaceMembership) {
    selectWorkspace(selectionOf(membership));
    router.push(next ? safeNext(next) : homeFor(membership.role));
  }

  if (memberships.isPending || skip) {
    return <LoadingState />;
  }
  if (memberships.error instanceof ApiError && memberships.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (memberships.isError) {
    return <ErrorState onRetry={() => void memberships.refetch()} />;
  }

  return (
    <AuthCard title={t("workspacesTitle")} description={t("workspacesSummary")}>
      <ul className="space-y-2">
        {records.map((membership) => {
          const usableRow = isUsableMembership(membership);
          return (
            <li key={membership.id}>
              <button
                type="button"
                className="w-full rounded-lg border border-border px-3 py-3 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!usableRow}
                onClick={() => choose(membership)}
              >
                <span className="block font-medium">{membership.organizationName}</span>
                <span className="block text-sm text-muted-foreground">
                  {ROLE_LABELS[membership.role]}
                  {" · "}
                  {membership.branchScope ? membership.branchName : t("allBranches")}
                </span>
                {usableRow ? null : (
                  <span className="mt-1 block text-sm text-destructive">{reasonFor(membership, t)}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <Button type="button" variant="outline" className="w-full" onClick={signOut}>
        {t("signOut")}
      </Button>
    </AuthCard>
  );
}

function reasonFor(membership: WorkspaceMembership, t: (key: "suspended" | "invitationExpired" | "unavailable") => string) {
  if (membership.organizationStatus !== "active") {
    return t("suspended");
  }
  if (membership.status === "expired") {
    return t("invitationExpired");
  }
  return t("unavailable");
}
