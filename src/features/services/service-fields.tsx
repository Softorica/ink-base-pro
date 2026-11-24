"use client";

import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { CatalogExtras } from "@/features/services/catalog-fields";
import { PRICING_MODES } from "@/lib/constants/pricing";
import { formatMoneyInput } from "@/lib/money-input";
import type { CatalogDraft } from "@/schemas/catalog";
import type { ServiceInput } from "@/schemas/onboarding";

export type ServiceTemplateOption = {
  id: string;
  name: string;
  summary: string;
  pricingMode: ServiceInput["pricingMode"];
  durationMinutes: number;
  priceMinor: number;
  depositMinor: number;
};

const control =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export function ServiceFields<T extends ServiceInput>({
  value,
  errors,
  templates,
  onChange,
  catalog,
}: {
  value: T;
  errors: Partial<Record<string, string>>;
  templates: ServiceTemplateOption[];
  onChange: (next: T) => void;
  catalog?: boolean;
}) {
  const t = useTranslations("forms");
  const catalogText = useTranslations("catalog");
  const extra = value as T & CatalogDraft;

  function applyTemplate(template: ServiceTemplateOption) {
    onChange({
      ...value,
      templateId: template.id,
      name: template.name,
      pricingMode: template.pricingMode,
      durationText: String(template.durationMinutes),
      priceText: formatMoneyInput(template.priceMinor),
      depositText: formatMoneyInput(template.depositMinor),
    });
  }

  return (
    <div className="space-y-3">
      {templates.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {templates.map((template) => (
            <button
              key={template.id}
              type="button"
              className={value.templateId === template.id ? "rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground" : "rounded-full border border-border px-3 py-1 text-xs"}
              onClick={() => applyTemplate(template)}
            >
              {template.name}
            </button>
          ))}
        </div>
      ) : null}
      {templates.find((item) => item.id === value.templateId)?.summary ? (
        <p className="text-sm text-muted-foreground">{templates.find((item) => item.id === value.templateId)?.summary}</p>
      ) : null}
      <FormField id="service-name" label={t("serviceName")} error={errors.name}>
        <Input id="service-name" value={value.name} aria-invalid={Boolean(errors.name)} onChange={(event) => onChange({ ...value, templateId: "", name: event.target.value })} />
      </FormField>
      {catalog ? (
        <FormField id="service-category" label={catalogText("category")} error={errors.category}>
          <Input id="service-category" value={extra.category} aria-invalid={Boolean(errors.category)} onChange={(event) => onChange({ ...extra, category: event.target.value })} />
        </FormField>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="service-mode" label={t("pricing")} error={errors.pricingMode}>
          <select id="service-mode" className={control} value={value.pricingMode} onChange={(event) => onChange({ ...value, pricingMode: event.target.value as ServiceInput["pricingMode"] })}>
            {PRICING_MODES.map((mode) => (
              <option key={mode} value={mode}>{t(`modes.${mode}`)}</option>
            ))}
          </select>
        </FormField>
        <FormField id="service-duration" label={t("duration")} error={errors.durationText}>
          <Input id="service-duration" inputMode="numeric" value={value.durationText} aria-invalid={Boolean(errors.durationText)} onChange={(event) => onChange({ ...value, durationText: event.target.value })} />
        </FormField>
        <FormField id="service-price" label={t("price")} error={errors.priceText}>
          <Input id="service-price" inputMode="decimal" value={value.priceText} aria-invalid={Boolean(errors.priceText)} onChange={(event) => onChange({ ...value, priceText: event.target.value })} />
        </FormField>
        {catalog && extra.depositPolicy === "percentage" ? (
          <FormField id="service-percent" label={catalogText("percent")} error={errors.percentText}>
            <Input id="service-percent" inputMode="numeric" value={extra.percentText} aria-invalid={Boolean(errors.percentText)} onChange={(event) => onChange({ ...extra, percentText: event.target.value })} />
          </FormField>
        ) : (
          <FormField id="service-deposit" label={t("deposit")} error={errors.depositText}>
            <Input id="service-deposit" inputMode="decimal" value={value.depositText} aria-invalid={Boolean(errors.depositText)} onChange={(event) => onChange({ ...value, depositText: event.target.value })} />
          </FormField>
        )}
      </div>
      {catalog ? <CatalogExtras extra={extra} errors={errors} onChange={onChange} /> : null}
      <p className="text-sm text-muted-foreground">{t("taxNote")}</p>
    </div>
  );
}
