"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { secrets } from "@/mocks/auth/credentials";
import { fetchDevAccounts, postDevSignIn } from "@/features/auth/api";
import { useEnterWorkspace } from "@/features/auth/use-enter-workspace";

export function stateLabel(t: ReturnType<typeof useTranslations>, state: string) {
  if (state === "ready" || state === "mfa" || state === "unverified" || state === "locked" || state === "blocked") {
    return t(state);
  }
  return state;
}

export function DevSignIn() {
  const t = useTranslations("dev");
  const router = useRouter();
  const enter = useEnterWorkspace();
  const [message, setMessage] = useState<string | null>(null);
  const accounts = useQuery({ queryKey: ["dev-accounts"], queryFn: fetchDevAccounts });
  const listed = accounts.data ?? secrets.map((account) => ({ email: account.email, userId: account.email, state: "ready" as const }));
  const mutation = useMutation({
    mutationFn: postDevSignIn,
    onSuccess: (result) => {
      setMessage(null);
      if (result.status === "unverified") {
        router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
        return;
      }
      if (result.status === "mfa") {
        return;
      }
      enter(result, null);
    },
    onError: (error: Error) => setMessage(error.message),
  });

  return (
    <div className="rounded-lg bg-muted/50 p-2">
      <p className="px-2 pt-1 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{t("quickSignIn")}</p>
      <ul className="max-h-28 space-y-0.5 overflow-auto">
        {listed.map((account) => (
          <li key={account.userId}>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate(account.email)}
            >
              <span className="truncate">{account.email}</span>
              <span className="shrink-0 text-muted-foreground">{stateLabel(t, account.state)}</span>
            </button>
          </li>
        ))}
      </ul>
      {message ? <p className="mt-1 text-xs text-destructive">{message}</p> : null}
    </div>
  );
}
