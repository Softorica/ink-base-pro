"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSaveTax } from "@/features/tax/use-tax";
import { ApiError } from "@/lib/api/client";
import type { TaxInput } from "@/schemas/tax";

const empty: TaxInput = {
  name: "",
  jurisdiction: "",
  rate: "",
  inclusive: false,
  effectiveFrom: "",
  effectiveTo: "",
  exemption: false,
  publish: false,
};

export function TaxForm() {
  const t = useTranslations("tax");
  const save = useSaveTax();
  const [value, setValue] = useState(empty);
  const message = save.error instanceof ApiError ? save.error.message : "";

  function submit(publish: boolean) {
    save.mutate({ ...value, publish }, { onSuccess: () => setValue(empty) });
  }

  return (
    <form
      aria-label={t("add")}
      className="grid gap-3 rounded-md border border-border p-4 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        submit(false);
      }}
    >
      <h2 className="text-sm font-semibold sm:col-span-2">{t("add")}</h2>
      {message ? <p role="alert" className="text-sm text-destructive sm:col-span-2">{message}</p> : null}
      <Field id="tax-name" label={t("name")} value={value.name} onChange={(name) => setValue({ ...value, name })} />
      <Field id="tax-jurisdiction" label={t("jurisdiction")} value={value.jurisdiction} onChange={(jurisdiction) => setValue({ ...value, jurisdiction })} />
      <Field id="tax-rate" label={t("rate")} value={value.rate} onChange={(rate) => setValue({ ...value, rate })} />
      <Field id="tax-from" label={t("from")} type="date" value={value.effectiveFrom} onChange={(effectiveFrom) => setValue({ ...value, effectiveFrom })} />
      <Field id="tax-to" label={t("to")} type="date" value={value.effectiveTo} onChange={(effectiveTo) => setValue({ ...value, effectiveTo })} />
      <label className="flex items-center gap-2 text-sm" htmlFor="tax-inclusive">
        <input id="tax-inclusive" type="checkbox" checked={value.inclusive} onChange={(event) => setValue({ ...value, inclusive: event.target.checked })} />
        {t("inclusive")}
      </label>
      <label className="flex items-center gap-2 text-sm" htmlFor="tax-exemption">
        <input id="tax-exemption" type="checkbox" checked={value.exemption} onChange={(event) => setValue({ ...value, exemption: event.target.checked })} />
        {t("exemption")}
      </label>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <Button type="submit" variant="outline" disabled={save.isPending}>{t("add")}</Button>
        <Button type="button" disabled={save.isPending} onClick={() => submit(true)}>{t("publish")}</Button>
      </div>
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
