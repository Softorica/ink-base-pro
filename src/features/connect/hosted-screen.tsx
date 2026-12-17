"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { ApiError, apiRequest } from "@/lib/api/client";
import { useSessionStore } from "@/stores/session-store";

import { rememberConnect } from "./connect-screen";

export function HostedScreen({ remediate = false }: { remediate?: boolean }) {
  const t = useTranslations("connect");
  const router = useRouter();
  const client = useQueryClient();
  const branchId = useSessionStore((state) => state.branchId);
  const [message, setMessage] = useState("");
  async function finish() {
    try {
      const result = await apiRequest("/connect/provider", { method: "POST", body: { action: "refresh" } });
      rememberConnect(client, branchId, result.data);
      router.push("/connect");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : t("failed"));
    }
  }
  return (
    <section className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-xl font-semibold">{t("hosted")}</h1>
      <p className="text-sm">{remediate ? t("remediateBody") : t("hostedBody")}</p>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <Button type="button" onClick={() => void finish()}>{t("return")}</Button>
    </section>
  );
}
