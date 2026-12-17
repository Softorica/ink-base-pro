"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable } from "@/components/shared/record-table";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchInsurance, savePolicy, type PolicyInput } from "@/features/insurance/api";
import { ApiError } from "@/lib/api/client";
import { useSessionStore } from "@/stores/session-store";
import { useState } from "react";

export function InsuranceScreen({ policyId = "" }: { policyId?: string }) {
  const t = useTranslations("insurance");
  const branchId = useSessionStore((state) => state.branchId);
  const query = useQuery({ queryKey: ["insurance", branchId], queryFn: fetchInsurance, enabled: Boolean(branchId) });
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const policy = query.data.policies.find((item) => item.id === policyId);
  if (policyId && policy) return <CoverageEditor policy={policy} claims={query.data.claims.filter((item) => item.policyId === policy.id)} />;
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} />
      <section aria-label={t("reminders")} className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <h2 className="text-base font-semibold">{t("reminders")}</h2>
        <ul className="mt-2 divide-y divide-border text-sm">{query.data.reminders.map((item) => <li key={item.id} className="py-2">{`${item.carrier} · ${item.coverage} · ${item.expiresOn}`}</li>)}</ul>
      </section>
      <RecordTable headers={[t("title"), t("coverage")]} template="md:grid-cols-[minmax(0,1fr)_auto]">
        {query.data.policies.map((item) => (
          <li key={item.id}>
            <Link href={`/insurance/${item.id}`} className="grid items-center gap-3 px-4 py-3 text-sm md:grid-cols-[minmax(0,1fr)_auto]">
              <span className="font-medium">{`${item.carrier} · ${item.policyNumber}`}</span>
              <span className="text-muted-foreground">{item.coverage}</span>
            </Link>
          </li>
        ))}
      </RecordTable>
    </div>
  );
}

function CoverageEditor({ policy, claims }: { policy: PolicyInput & { id: string }; claims: { id: string; summary: string; status: string; openedOn: string }[] }) {
  const t = useTranslations("insurance");
  const client = useQueryClient();
  const save = useMutation({ mutationFn: (input: PolicyInput) => savePolicy(policy.id, input), onSuccess: () => void client.invalidateQueries({ queryKey: ["insurance"] }) });
  const [coverage, setCoverage] = useState(policy.coverage);
  const [carrier, setCarrier] = useState(policy.carrier);
  const [policyNumber, setPolicyNumber] = useState(policy.policyNumber);
  const [startsOn, setStartsOn] = useState(policy.startsOn);
  const [expiresOn, setExpiresOn] = useState(policy.expiresOn);
  const [documentName, setDocumentName] = useState(policy.documentName);
  const message = save.error instanceof ApiError ? save.error.message : "";
  return (
    <form className="mx-auto max-w-xl space-y-3" onSubmit={(event) => event.preventDefault()}>
      <h1 className="text-xl font-semibold">{t("editor")}</h1>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {save.isSuccess ? <p className="text-sm">{t("saved")}</p> : null}
      <Field id="policy-carrier" label={t("carrier")} value={carrier} onChange={setCarrier} />
      <Field id="policy-number" label={t("number")} value={policyNumber} onChange={setPolicyNumber} />
      <Field id="policy-coverage" label={t("coverage")} value={coverage} onChange={setCoverage} />
      <Field id="policy-start" label={t("starts")} value={startsOn} onChange={setStartsOn} type="date" />
      <Field id="policy-end" label={t("expires")} value={expiresOn} onChange={setExpiresOn} type="date" />
      <Field id="policy-document" label={t("document")} value={documentName} onChange={setDocumentName} />
      <Button type="button" disabled={save.isPending} onClick={() => save.mutate({ carrier, policyNumber, coverage, startsOn, expiresOn, documentName })}>{t("update")}</Button>
      <section aria-label={t("claims")}>
        <h2 className="text-base font-semibold">{t("claims")}</h2>
        <ul className="text-sm">{claims.map((item) => <li key={item.id}>{`${item.summary} · ${item.openedOn} · ${item.status}`}</li>)}</ul>
      </section>
    </form>
  );
}

function Field({ id, label, value, onChange, type = "text" }: { id: string; label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
