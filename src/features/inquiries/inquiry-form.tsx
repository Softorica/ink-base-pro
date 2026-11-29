"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StudioMissing } from "@/features/public-studio/studio-missing";
import { useInquiryContext, useSubmitInquiry } from "@/features/inquiries/use-inquiries";
import { ApiError } from "@/lib/api/client";
import { MAX_INQUIRY_BYTES, MAX_INQUIRY_FILES, inquiryFieldErrors, type InquiryInput } from "@/schemas/inquiries";

const control = "h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm";

const empty: InquiryInput = {
  name: "",
  email: "",
  phone: "",
  style: "",
  placement: "",
  budget: "",
  description: "",
  attachments: [],
  serviceId: "",
  artistId: "",
  consent: false,
  company: "",
  source: "",
};

export function InquiryForm({ slug, source }: { slug: string; source: string }) {
  const t = useTranslations("inquiries");
  const query = useInquiryContext(slug);
  const submit = useSubmitInquiry(slug);
  const [value, setValue] = useState<InquiryInput>({ ...empty, source });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  if (query.isLoading) {
    return <main className="mx-auto max-w-3xl p-4"><LoadingState /></main>;
  }
  if (query.error instanceof ApiError && query.error.code === "NOT_FOUND") {
    return <StudioMissing />;
  }
  if (query.isError || !query.data) {
    return <main className="mx-auto max-w-3xl p-4"><ErrorState onRetry={() => void query.refetch()} /></main>;
  }

  const view = query.data;
  const server = submit.error instanceof ApiError ? submit.error.message : "";

  function set<K extends keyof InquiryInput>(key: K, next: InquiryInput[K]) {
    setValue((current) => ({ ...current, [key]: next }));
  }

  function onFiles(list: FileList | null) {
    const files = [...(list ?? [])];
    if (files.length > MAX_INQUIRY_FILES) {
      setErrors((current) => ({ ...current, attachments: "tooManyFiles" }));
      set("attachments", []);
      return;
    }
    if (files.some((file) => file.size > MAX_INQUIRY_BYTES)) {
      setErrors((current) => ({ ...current, attachments: "fileTooLarge" }));
      set("attachments", []);
      return;
    }
    setErrors((current) => ({ ...current, attachments: "" }));
    set("attachments", files.map((file) => ({ name: file.name, size: file.size })));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const fields = inquiryFieldErrors(value);
    const next: Record<string, string> = {};
    for (const [key, codes] of Object.entries(fields)) {
      const code = codes[0];
      if (code) {
        next[key] = code;
      }
    }
    setErrors(next);
    if (Object.keys(next).length === 0) {
      submit.mutate({ ...value, source }, { onSuccess: () => setSent(true) });
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Link href={`/public/studios/${slug}`} className="text-sm text-primary">{t("backStudio")}</Link>
      <h1 className="text-2xl font-semibold">{t("formTitle")}</h1>
      <p className="text-sm text-muted-foreground">{view.studioName}</p>
      {view.closed ? (
        <div className="rounded-md border border-border p-3 text-sm">
          <p className="font-medium">{t("closedTitle")}</p>
          <p className="text-muted-foreground">{t("closedBody")}</p>
          <ul className="mt-2 space-y-1">
            {view.hours.map((item) => <li key={item.branch}>{item.branch}: {item.summary}</li>)}
          </ul>
        </div>
      ) : null}
      {sent ? <p className="text-sm">{t("sent")}</p> : (
        <form className="grid gap-3" onSubmit={onSubmit}>
          {server ? <p role="alert" className="text-sm text-destructive">{server}</p> : null}
          <FormField id="inquiry-name" label={t("name")} error={errors.name ? t(errors.name) : undefined}>
            <Input id="inquiry-name" value={value.name} onChange={(event) => set("name", event.target.value)} />
          </FormField>
          <FormField id="inquiry-email" label={t("email")} error={errors.email ? t(errors.email) : undefined}>
            <Input id="inquiry-email" type="email" value={value.email} onChange={(event) => set("email", event.target.value)} />
          </FormField>
          <FormField id="inquiry-phone" label={t("phone")} error={errors.phone ? t(errors.phone) : undefined}>
            <Input id="inquiry-phone" value={value.phone} onChange={(event) => set("phone", event.target.value)} />
          </FormField>
          <FormField id="inquiry-style" label={t("style")} error={errors.style ? t(errors.style) : undefined}>
            <Input id="inquiry-style" value={value.style} onChange={(event) => set("style", event.target.value)} />
          </FormField>
          <FormField id="inquiry-placement" label={t("placement")} error={errors.placement ? t(errors.placement) : undefined}>
            <Input id="inquiry-placement" value={value.placement} onChange={(event) => set("placement", event.target.value)} />
          </FormField>
          <FormField id="inquiry-budget" label={t("budget")} error={errors.budget ? t(errors.budget) : undefined}>
            <Input id="inquiry-budget" inputMode="numeric" value={value.budget} onChange={(event) => set("budget", event.target.value)} />
          </FormField>
          <FormField id="inquiry-description" label={t("description")} error={errors.description ? t(errors.description) : undefined}>
            <textarea id="inquiry-description" className={control} value={value.description} onChange={(event) => set("description", event.target.value)} />
          </FormField>
          <FormField id="inquiry-files" label={t("attachments")} error={errors.attachments ? t(errors.attachments) : undefined}>
            <Input id="inquiry-files" type="file" multiple onChange={(event) => onFiles(event.target.files)} />
          </FormField>
          <Choice id="inquiry-service" label={t("service")} value={value.serviceId} options={view.services} onChange={(next) => set("serviceId", next)} />
          <Choice id="inquiry-artist" label={t("artist")} value={value.artistId} options={view.artists} onChange={(next) => set("artistId", next)} />
          <div className="space-y-1">
            <label className="flex items-center gap-2 text-sm" htmlFor="inquiry-consent">
              <input id="inquiry-consent" type="checkbox" className="size-4 accent-primary" checked={value.consent} onChange={(event) => set("consent", event.target.checked)} />
              {t("consent")}
            </label>
            {errors.consent ? <p className="text-sm text-destructive">{t(errors.consent)}</p> : null}
          </div>
          <div className="sr-only">
            <label htmlFor="inquiry-company">{t("company")}</label>
            <input id="inquiry-company" tabIndex={-1} autoComplete="off" value={value.company} onChange={(event) => set("company", event.target.value)} />
          </div>
          <Button type="submit" disabled={submit.isPending}>{t("send")}</Button>
        </form>
      )}
    </main>
  );
}

function Choice({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { id: string; name: string }[];
  onChange: (value: string) => void;
}) {
  const t = useTranslations("inquiries");
  return (
    <FormField id={id} label={label}>
      <select id={id} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{t("noPreference")}</option>
        {options.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </FormField>
  );
}
