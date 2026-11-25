"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { PortfolioEditor } from "@/features/profile/portfolio-editor";
import { fetchPortfolio, savePortfolio } from "@/features/profile/portfolio-api";
import { ApiError } from "@/lib/api/client";
import type { ProfileInput } from "@/schemas/onboarding";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function PortfolioScreen() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  const query = useQuery({
    queryKey: ["portfolio", branchId, scenario],
    queryFn: () => fetchPortfolio(),
    enabled: Boolean(branchId),
  });
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <PortfolioForm initial={query.data} />;
}

function PortfolioForm({ initial }: { initial: ProfileInput }) {
  const t = useTranslations("profile");
  const client = useQueryClient();
  const [value, setValue] = useState(initial);
  const [notice, setNotice] = useState("");
  const save = useMutation({
    mutationFn: (next: ProfileInput) => savePortfolio(next.portfolio),
    onSuccess: (profile) => {
      setValue(profile);
      setNotice(t("saved"));
      void client.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold">{t("portfolio")}</h1>
        <p className="text-sm text-muted-foreground">{t("portfolioSummary")}</p>
      </header>
      {notice ? <p className="text-sm">{notice}</p> : null}
      <PortfolioEditor value={value} onChange={(next) => save.mutate(next)} />
    </div>
  );
}
