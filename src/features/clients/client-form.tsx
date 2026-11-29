"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clientFieldErrors, clientInputSchema, type ClientInput } from "@/schemas/clients";

const empty: ClientInput = {
  displayName: "",
  email: "",
  phone: "",
  preferences: "",
  notes: "",
  tags: "",
  photos: false,
  photoConsent: false,
  outreach: false,
  outreachConsent: false,
};

export function ClientForm({
  initial,
  submitLabel,
  pending,
  serverErrors,
  onSubmit,
}: {
  initial?: ClientInput;
  submitLabel: string;
  pending?: boolean;
  serverErrors?: Record<string, string>;
  onSubmit: (input: ClientInput) => void;
}) {
  const t = useTranslations("clients");
  const [value, setValue] = useState<ClientInput>(initial ?? empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const shown = { ...errors, ...serverErrors };

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = clientInputSchema.safeParse(value);
    if (!parsed.success) {
      return;
    }
    const fields = clientFieldErrors(parsed.data);
    const next: Record<string, string> = {};
    for (const [key, codes] of Object.entries(fields)) {
      const code = codes[0];
      if (code) {
        next[key] = code;
      }
    }
    setErrors(next);
    if (Object.keys(next).length === 0) {
      onSubmit(parsed.data);
    }
  }

  function set<K extends keyof ClientInput>(key: K, next: ClientInput[K]) {
    setValue({ ...value, [key]: next });
  }

  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
      <FormField id="client-name" label={t("name")} error={shown.displayName ? t(shown.displayName) : undefined}>
        <Input id="client-name" value={value.displayName} onChange={(event) => set("displayName", event.target.value)} />
      </FormField>
      <FormField id="client-email" label={t("email")} error={shown.email ? t(shown.email) : undefined}>
        <Input id="client-email" type="email" value={value.email} onChange={(event) => set("email", event.target.value)} />
      </FormField>
      <FormField id="client-phone" label={t("phone")} error={shown.phone ? t(shown.phone) : undefined}>
        <Input id="client-phone" value={value.phone} onChange={(event) => set("phone", event.target.value)} />
      </FormField>
      <FormField id="client-tags" label={t("tags")}>
        <Input id="client-tags" value={value.tags} onChange={(event) => set("tags", event.target.value)} />
      </FormField>
      <FormField id="client-preferences" label={t("preferences")}>
        <textarea id="client-preferences" className="h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={value.preferences} onChange={(event) => set("preferences", event.target.value)} />
      </FormField>
      <FormField id="client-notes" label={t("notes")}>
        <textarea id="client-notes" className="h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={value.notes} onChange={(event) => set("notes", event.target.value)} />
      </FormField>
      <Check id="client-photos" label={t("photos")} checked={value.photos} onChange={(checked) => set("photos", checked)} />
      <Check id="client-photo-consent" label={t("photoConsent")} checked={value.photoConsent} error={shown.photoConsent ? t(shown.photoConsent) : undefined} onChange={(checked) => set("photoConsent", checked)} />
      <Check id="client-outreach" label={t("outreach")} checked={value.outreach} onChange={(checked) => set("outreach", checked)} />
      <Check id="client-outreach-consent" label={t("outreachConsent")} checked={value.outreachConsent} error={shown.outreachConsent ? t(shown.outreachConsent) : undefined} onChange={(checked) => set("outreachConsent", checked)} />
      <Button type="submit" disabled={pending}>{submitLabel}</Button>
    </form>
  );
}

function Check({
  id,
  label,
  checked,
  error,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  error?: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="flex items-center gap-2 text-sm" htmlFor={id}>
        <input id={id} type="checkbox" className="size-4 accent-primary" checked={checked} onChange={(event) => onChange(event.target.checked)} />
        {label}
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
