"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEligibility, useSaveEligibility } from "@/features/services/use-services";
import type { EligibilityView } from "@/schemas/eligibility";

export function EligibilityMatrix({ serviceId }: { serviceId: string }) {
  const query = useEligibility(serviceId);
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <MatrixForm serviceId={serviceId} initial={query.data.cells} />;
}

function MatrixForm({ serviceId, initial }: { serviceId: string; initial: EligibilityView["cells"] }) {
  const t = useTranslations("profile");
  const save = useSaveEligibility(serviceId);
  const [cells, setCells] = useState(initial);
  const [notice, setNotice] = useState("");

  function update(index: number, patch: Partial<EligibilityView["cells"][number]>) {
    setCells(cells.map((cell, cellIndex) => (cellIndex === index ? { ...cell, ...patch } : cell)));
  }

  return (
    <section aria-labelledby="eligibility-heading" className="space-y-3 rounded-md border border-border p-3">
      <h2 id="eligibility-heading" className="text-sm font-semibold">{t("eligibility")}</h2>
      <p className="text-sm text-muted-foreground">{t("eligibilityHint")}</p>
      <ul className="space-y-3">
        {cells.map((cell, index) => {
          const who = `${cell.artistName} at ${cell.branchName}`;
          return (
            <li key={`${cell.userId}-${cell.branchId}`} className="space-y-2 rounded-md border border-border p-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-primary" checked={cell.eligible} onChange={(event) => update(index, { eligible: event.target.checked })} />
                {who}
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor={`open-${cell.userId}`}>{t("opens", { who })}</Label>
                  <Input id={`open-${cell.userId}`} type="time" value={cell.open} onChange={(event) => update(index, { open: event.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`close-${cell.userId}`}>{t("closes", { who })}</Label>
                  <Input id={`close-${cell.userId}`} type="time" value={cell.close} onChange={(event) => update(index, { close: event.target.value })} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {notice ? <p className="text-sm">{notice}</p> : null}
      <Button type="button" disabled={save.isPending} onClick={() => save.mutate(cells, { onSuccess: () => setNotice(t("eligibilitySaved")) })}>
        {t("saveEligibility")}
      </Button>
    </section>
  );
}
