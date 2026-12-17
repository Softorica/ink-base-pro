"use client";

import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { DEPOSIT_POLICIES, TAX_BEHAVIORS, type CatalogDraft } from "@/schemas/catalog";
import type { ServiceInput } from "@/schemas/onboarding";

const control =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export function CatalogExtras<T extends ServiceInput>({
  extra,
  errors,
  onChange,
}: {
  extra: T & CatalogDraft;
  errors: Partial<Record<string, string>>;
  onChange: (next: T) => void;
}) {
  const t = useTranslations("catalog");

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <FormField id="service-description" label={t("description")} error={errors.description}>
        <textarea id="service-description" className={`${control} h-20 py-2`} value={extra.description} onChange={(event) => onChange({ ...extra, description: event.target.value })} />
      </FormField>
      <FormField id="service-tax" label={t("taxBehavior")} error={errors.taxBehavior}>
        <select id="service-tax" className={control} value={extra.taxBehavior} onChange={(event) => onChange({ ...extra, taxBehavior: event.target.value as CatalogDraft["taxBehavior"] })}>
          {TAX_BEHAVIORS.map((item) => (
            <option key={item} value={item}>{t(`tax.${item}`)}</option>
          ))}
        </select>
      </FormField>
      <FormField id="service-policy" label={t("depositPolicy")} error={errors.depositPolicy}>
        <select id="service-policy" className={control} value={extra.depositPolicy} onChange={(event) => onChange({ ...extra, depositPolicy: event.target.value as CatalogDraft["depositPolicy"] })}>
          {DEPOSIT_POLICIES.map((item) => (
            <option key={item} value={item}>{t(`policy.${item}`)}</option>
          ))}
        </select>
      </FormField>
      <FormField id="service-buffer" label={t("buffer")} error={errors.bufferText}>
        <Input id="service-buffer" inputMode="numeric" value={extra.bufferText} aria-invalid={Boolean(errors.bufferText)} onChange={(event) => onChange({ ...extra, bufferText: event.target.value })} />
      </FormField>
      <FormField id="service-notice" label={t("noticeHours")} error={errors.noticeText}>
        <Input id="service-notice" inputMode="numeric" value={extra.noticeText} aria-invalid={Boolean(errors.noticeText)} onChange={(event) => onChange({ ...extra, noticeText: event.target.value })} />
      </FormField>
      <FormField id="service-visibility" label={t("visibility")} error={errors.visibility}>
        <select id="service-visibility" className={control} value={extra.visibility} onChange={(event) => onChange({ ...extra, visibility: event.target.value as CatalogDraft["visibility"] })}>
          <option value="draft">{t("status.draft")}</option>
          <option value="published">{t("status.published")}</option>
        </select>
      </FormField>
    </div>
  );
}
