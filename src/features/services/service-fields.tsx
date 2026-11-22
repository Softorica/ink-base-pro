"use client";

import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { PRICING_MODES } from "@/lib/constants/pricing";
import { formatMoneyInput } from "@/lib/money-input";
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

export function ServiceFields({
  value,
  errors,
  templates,
  onChange,
}: {
  value: ServiceInput;
  errors: Partial<Record<string, string>>;
  templates: ServiceTemplateOption[];
  onChange: (next: ServiceInput) => void;
}) {
  const t = useTranslations("forms");

  function applyTemplate(template: ServiceTemplateOption) {
    onChange({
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
      {templates.find((item) => item.id === value.templateId)?.summary ? (
        <p className="text-sm text-muted-foreground">{templates.find((item) => item.id === value.templateId)?.summary}</p>
      ) : null}
      <FormField id="service-name" label={t("serviceName")} error={errors.name}>
        <Input id="service-name" value={value.name} aria-invalid={Boolean(errors.name)} onChange={(event) => onChange({ ...value, templateId: "", name: event.target.value })} />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="service-mode" label={t("pricing")} error={errors.pricingMode}>
          <select id="service-mode" className={control} value={value.pricingMode} onChange={(event) => onChange({ ...value, pricingMode: event.target.value as ServiceInput["pricingMode"] })}>
            {PRICING_MODES.map((mode) => (
              <option key={mode} value={mode}>{t(`modes.${mode}`)}</option>
            ))}
          </select>
        </FormField>
        <FormField id="service-duration" label={t("duration")} error={errors.durationText}>
          <Input id="service-duration" inputMode="numeric" value={value.durationText} onChange={(event) => onChange({ ...value, durationText: event.target.value })} />
        </FormField>
        <FormField id="service-price" label={t("price")} error={errors.priceText}>
          <Input id="service-price" inputMode="decimal" value={value.priceText} onChange={(event) => onChange({ ...value, priceText: event.target.value })} />
        </FormField>
        <FormField id="service-deposit" label={t("deposit")} error={errors.depositText}>
          <Input id="service-deposit" inputMode="decimal" value={value.depositText} onChange={(event) => onChange({ ...value, depositText: event.target.value })} />
        </FormField>
      </div>
      <p className="text-sm text-muted-foreground">{t("taxNote")}</p>
    </div>
  );
}
