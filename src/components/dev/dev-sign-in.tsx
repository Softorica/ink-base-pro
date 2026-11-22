"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { fetchDevAccounts, postDevSignIn } from "@/features/auth/api";
import { useEnterWorkspace } from "@/features/auth/use-enter-workspace";

export function DevSignIn() {
  const t = useTranslations("dev");
  const router = useRouter();
  const enter = useEnterWorkspace();
  const [message, setMessage] = useState<string | null>(null);
  const accounts = useQuery({ queryKey: ["dev-accounts"], queryFn: fetchDevAccounts });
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
    <div className="mb-3">
      <p className="mb-1 text-xs text-muted-foreground">{t("quickSignIn")}</p>
      {accounts.isError ? <p className="text-xs text-destructive">{t("blocked")}</p> : null}
      <ul className="max-h-40 space-y-1 overflow-auto">
        {(accounts.data ?? []).map((account) => (
          <li key={account.userId}>
            <button
              type="button"
              className="w-full rounded-md px-2 py-1 text-left text-xs hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate(account.email)}
            >
              {account.email}
              <span className="ml-1 text-muted-foreground">{t(account.state)}</span>
            </button>
          </li>
        ))}
      </ul>
      {message ? <p className="mt-1 text-xs text-destructive">{message}</p> : null}
    </div>
  );
}
