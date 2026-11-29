"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormIssue } from "@/features/forms/form-issue";
import { useCreateForm, useFormTemplate, usePublishForm } from "@/features/forms/use-forms";
import { ApiError } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { FIELD_TYPES, type FormField, type FormTemplateView } from "@/schemas/forms";
import { useSessionStore } from "@/stores/session-store";

const control = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm";

export function FormEditor({ id = "" }: { id?: string }) {
  const query = useFormTemplate(id);
  if (id && query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (id && (query.isError || !query.data)) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <EditorDraft key={query.data ? `${query.data.id}:${query.data.currentVersion}` : "new"} template={query.data} />;
}

function EditorDraft({ template }: { template?: FormTemplateView }) {
  const t = useTranslations("consent");
  const router = useRouter();
  const role = useSessionStore((state) => state.role);
  const create = useCreateForm();
  const publish = usePublishForm(template?.id ?? "");
  const [name, setName] = useState(template?.name ?? "");
  const [consentText, setConsentText] = useState(template?.consentText ?? "");
  const [fields, setFields] = useState<FormField[]>(template?.fields ?? [blankField()]);
  const allowed = template ? template.canEdit : can(role, "studio.consent.edit");
  const error = create.error ?? publish.error;
  const message = error instanceof ApiError ? error.message : "";

  function submit(event: FormEvent) {
    event.preventDefault();
    const body = {
      name,
      consentText,
      fields: fields.map((field) => ({
        ...field,
        options: field.options,
      })),
    };
    if (!template) {
      create.mutate(body, { onSuccess: (nextId) => router.push(`/forms/${nextId}`) });
      return;
    }
    publish.mutate(body);
  }

  return (
    <div className="space-y-4">
      <Link href="/forms" className="text-sm text-primary">{t("back")}</Link>
      <h1 className="text-xl font-semibold">{template?.name ?? t("newTemplate")}</h1>
      <form className="grid max-w-full gap-3" onSubmit={submit}>
        {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        <div className="space-y-1.5">
          <Label htmlFor="template-name">{t("name")}</Label>
          <Input id="template-name" value={name} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="template-consent">{t("consentText")}</Label>
          <textarea id="template-consent" className="min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={consentText} onChange={(event) => setConsentText(event.target.value)} />
        </div>
        {fields.map((field, index) => (
          <FieldRow key={field.id} field={field} onChange={(next) => setFields((current) => current.map((item, itemIndex) => itemIndex === index ? next : item))} />
        ))}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setFields((current) => [...current, blankField()])}>{t("addField")}</Button>
          {allowed ? <Button type="submit" disabled={create.isPending || publish.isPending}>{t("publish")}</Button> : null}
        </div>
      </form>
      {template && template.versions.length > 0 ? (
        <section aria-label={t("versions")}>
          <h2 className="mb-2 text-sm font-semibold">{t("versions")}</h2>
          <ul className="space-y-1 text-sm">
            {template.versions.map((item) => <li key={item.number}>{t("version", { number: item.number })}</li>)}
          </ul>
        </section>
      ) : null}
      {template && template.currentVersion > 0 ? <FormIssue template={template} /> : null}
    </div>
  );
}

function FieldRow({ field, onChange }: { field: FormField; onChange: (field: FormField) => void }) {
  const t = useTranslations("consent");
  const choices = field.options.join(", ");
  return (
    <div className="grid gap-2 rounded-md border border-border p-3 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor={`label-${field.id}`}>{t("fieldLabel")}</Label>
        <Input id={`label-${field.id}`} value={field.label} onChange={(event) => onChange({ ...field, label: event.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`type-${field.id}`}>{t("fieldType")}</Label>
        <select id={`type-${field.id}`} className={control} value={field.type} onChange={(event) => onChange({ ...field, type: event.target.value as FormField["type"] })}>
          {FIELD_TYPES.map((item) => <option key={item} value={item}>{t(`types.${item}`)}</option>)}
        </select>
      </div>
      {field.type === "choice" ? (
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor={`choices-${field.id}`}>{t("choices")}</Label>
          <Input id={`choices-${field.id}`} value={choices} onChange={(event) => onChange({ ...field, options: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} />
        </div>
      ) : null}
      <label className="flex items-center gap-2 text-sm" htmlFor={`required-${field.id}`}>
        <input id={`required-${field.id}`} type="checkbox" className="size-4 accent-primary" checked={field.required} onChange={(event) => onChange({ ...field, required: event.target.checked })} />
        {t("required")}
      </label>
    </div>
  );
}

function blankField(): FormField {
  return { id: `fld_${crypto.randomUUID().slice(0, 8)}`, label: "", type: "short", required: true, purpose: "answer", options: [] };
}
