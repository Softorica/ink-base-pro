"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRemoveAddon, useSaveAddon } from "@/features/services/use-services";
import { formatMinor } from "@/lib/money";
import { formatMoneyInput } from "@/lib/money-input";
import { firstIssues } from "@/lib/zod-issues";
import { addonInputSchema, emptyAddon, type AddonInput } from "@/schemas/catalog";
import type { ServiceDetail } from "@/schemas/catalog-view";

export function ServiceAddons({ serviceId, addons }: { serviceId: string; addons: ServiceDetail["addons"] }) {
  const t = useTranslations("catalog");
  const save = useSaveAddon(serviceId);
  const remove = useRemoveAddon(serviceId);
  const [value, setValue] = useState<AddonInput>(emptyAddon);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmId, setConfirmId] = useState("");

  function submit() {
    const parsed = addonInputSchema.safeParse(value);
    if (!parsed.success) {
      setErrors(firstIssues(parsed.error));
      return;
    }
    setErrors({});
    save.mutate(parsed.data, { onSuccess: () => setValue(emptyAddon) });
  }

  return (
    <section aria-labelledby="addon-heading" className="space-y-3 rounded-md border border-border p-3">
      <h2 id="addon-heading" className="text-sm font-semibold">{t("addons")}</h2>
      <ul className="space-y-2">
        {addons.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>{item.name} · {formatMinor(item.priceDeltaMinor, "USD")} · {item.minutesDelta} min · {item.eligible ? t("eligibleYes") : t("eligibleNo")}</span>
            <span className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setValue({ id: item.id, name: item.name, priceText: formatMoneyInput(item.priceDeltaMinor), minutesText: String(item.minutesDelta), eligible: item.eligible })}>
                {t("editAddon", { name: item.name })}
              </Button>
              {confirmId === item.id ? (
                <Button type="button" variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate(item.id, { onSuccess: () => setConfirmId("") })}>
                  {t("confirmRemove")}
                </Button>
              ) : (
                <Button type="button" variant="outline" onClick={() => setConfirmId(item.id)}>{t("removeAddon", { name: item.name })}</Button>
              )}
            </span>
          </li>
        ))}
      </ul>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="addon-name" label={t("addonName")} error={errors.name}>
          <Input id="addon-name" value={value.name} aria-invalid={Boolean(errors.name)} onChange={(event) => setValue({ ...value, name: event.target.value })} />
        </FormField>
        <FormField id="addon-price" label={t("priceDelta")} error={errors.priceText}>
          <Input id="addon-price" inputMode="decimal" value={value.priceText} aria-invalid={Boolean(errors.priceText)} onChange={(event) => setValue({ ...value, priceText: event.target.value })} />
        </FormField>
        <FormField id="addon-minutes" label={t("timeDelta")} error={errors.minutesText}>
          <Input id="addon-minutes" inputMode="numeric" value={value.minutesText} aria-invalid={Boolean(errors.minutesText)} onChange={(event) => setValue({ ...value, minutesText: event.target.value })} />
        </FormField>
        <label className="flex items-center gap-2 self-end text-sm" htmlFor="addon-eligible">
          <input id="addon-eligible" type="checkbox" className="size-4 accent-primary" checked={value.eligible} onChange={(event) => setValue({ ...value, eligible: event.target.checked })} />
          {t("eligible")}
        </label>
      </div>
      <Button type="button" onClick={submit} disabled={save.isPending}>{t("saveAddon")}</Button>
    </section>
  );
}
