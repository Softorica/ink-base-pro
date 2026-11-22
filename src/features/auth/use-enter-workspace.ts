"use client";

import { useRouter } from "next/navigation";

import { routeAfterIdentity, selectionOf } from "@/features/auth/membership-rules";
import type { LoginResult } from "@/schemas/auth";
import { useSessionStore } from "@/stores/session-store";

export function useEnterWorkspace() {
  const router = useRouter();
  const signIn = useSessionStore((state) => state.signIn);
  const selectWorkspace = useSessionStore((state) => state.selectWorkspace);

  return (result: LoginResult, next: string | null) => {
    if (result.status === "needs_organization") {
      signIn(result.userId);
      router.push("/onboarding");
      return;
    }
    if (result.status !== "authenticated") {
      return;
    }
    signIn(result.userId);
    routeAfterIdentity(result.memberships, next, (membership) => {
      selectWorkspace(selectionOf(membership));
    }, (href) => router.push(href));
  };
}
