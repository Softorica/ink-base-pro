"use client";

import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { US_STATE_CODES } from "@/lib/constants/us-states";
import { US_TIMEZONES } from "@/lib/constants/us-timezones";
import { WEEKDAYS, type Weekday } from "@/schemas/branch";
import type { BranchInput } from "@/schemas/onboarding";

const control =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export function BranchFields({
  idPrefix,
  value,
  errors,
  onChange,
}: {
  idPrefix: string;
  value: BranchInput;
  errors: Partial<Record<string, string>>;
  onChange: (next: BranchInput) => void;
}) {
  const t = useTranslations("forms");
  const days = useTranslations("forms.days");
  const fieldErrors = useTranslations("forms.errors");

  function set<K extends keyof BranchInput>(key: K, next: BranchInput[K]) {
    onChange({ ...value, [key]: next });
  }

  function setHour(day: Weekday, patch: Partial<BranchInput["hours"][Weekday]>) {
    onChange({ ...value, hours: { ...value.hours, [day]: { ...value.hours[day], ...patch } } });
  }

  return (
    <div className="space-y-3">
      <FormField id={`${idPrefix}-name`} label={t("branchName")} error={errors.name}>
        <Input id={`${idPrefix}-name`} value={value.name} aria-invalid={Boolean(errors.name)} onChange={(event) => set("name", event.target.value)} />
      </FormField>
      <FormField id={`${idPrefix}-line1`} label={t("line1")} error={errors.line1}>
        <Input id={`${idPrefix}-line1`} value={value.line1} aria-invalid={Boolean(errors.line1)} onChange={(event) => set("line1", event.target.value)} />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField id={`${idPrefix}-city`} label={t("city")} error={errors.city}>
          <Input id={`${idPrefix}-city`} value={value.city} onChange={(event) => set("city", event.target.value)} />
        </FormField>
        <FormField id={`${idPrefix}-region`} label={t("state")} error={errors.region}>
          <select id={`${idPrefix}-region`} className={control} value={value.region} onChange={(event) => set("region", event.target.value)}>
            <option value="">{t("choose")}</option>
            {US_STATE_CODES.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </FormField>
        <FormField id={`${idPrefix}-zip`} label={t("zip")} error={errors.postalCode}>
          <Input id={`${idPrefix}-zip`} value={value.postalCode} onChange={(event) => set("postalCode", event.target.value)} />
        </FormField>
      </div>
      <FormField id={`${idPrefix}-zone`} label={t("timezone")} error={errors.timezone}>
        <select id={`${idPrefix}-zone`} className={control} value={value.timezone} onChange={(event) => set("timezone", event.target.value)}>
          <option value="">{t("choose")}</option>
          {US_TIMEZONES.map((zone) => (
            <option key={zone} value={zone}>{zone}</option>
          ))}
        </select>
      </FormField>
      <FormField id={`${idPrefix}-policy`} label={t("policy")} error={errors.appointmentPolicy}>
        <textarea id={`${idPrefix}-policy`} className={`${control} h-20 py-2`} value={value.appointmentPolicy} onChange={(event) => set("appointmentPolicy", event.target.value)} />
      </FormField>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">{t("hours")}</legend>
        {WEEKDAYS.map((day) => (
          <div key={day} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[7rem_auto_1fr_1fr]">
            <span className="text-sm">{days(day)}</span>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-primary" checked={value.hours[day].closed} onChange={(event) => setHour(day, { closed: event.target.checked })} />
              {t("closed")}
            </label>
            <Input type="time" aria-label={t("opens", { day: days(day) })} value={value.hours[day].open} disabled={value.hours[day].closed} onChange={(event) => setHour(day, { open: event.target.value })} />
            <Input type="time" aria-label={t("closes", { day: days(day) })} value={value.hours[day].close} disabled={value.hours[day].closed} onChange={(event) => setHour(day, { close: event.target.value })} />
          </div>
        ))}
        {errors.hours ? <p className="text-sm text-destructive">{fieldErrors("hours")}</p> : null}
      </fieldset>
    </div>
  );
}
