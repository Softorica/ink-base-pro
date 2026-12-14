"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { AdminQuery } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";
import { US_STATE_CODES } from "@/lib/constants/us-states";
import { US_TIMEZONES } from "@/lib/constants/us-timezones";
import { can } from "@/lib/permissions";
import { identitySchema, type IdentityInput } from "@/schemas/onboarding";
import { useSessionStore } from "@/stores/session-store";

export function IdentityScreen() {
  const role = useSessionStore((state) => state.role);
  const query = useQuery({
    queryKey: ["settings", "identity"],
    queryFn: () => apiRequest<IdentityInput>("/settings/identity").then((result) => identitySchema.parse(result.data)),
  });
  if (!can(role, "studio.identity")) {
    return <PermissionDenied />;
  }
  return (
    <AdminQuery query={query}>
      {(saved) => <IdentityForm key={saved.displayName} saved={saved} />}
    </AdminQuery>
  );
}

function IdentityForm({ saved }: { saved: IdentityInput }) {
  const t = useTranslations("settings");
  const client = useQueryClient();
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const save = useMutation({
    mutationFn: () => apiRequest("/settings/identity", { method: "POST", body: form }),
    onSuccess: () => {
      setPreview(false);
      void client.invalidateQueries({ queryKey: ["settings", "identity"] });
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(Object.fromEntries(Object.entries(error.fields).map(([key, value]) => [key, value[0] ?? "required"])));
      }
    },
  });
  useEffect(() => {
    if (!dirty) {
      return;
    }
    const warn = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest("a");
      if (link && !window.confirm(t("unsaved"))) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const unload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    document.addEventListener("click", warn, true);
    window.addEventListener("beforeunload", unload);
    return () => {
      document.removeEventListener("click", warn, true);
      window.removeEventListener("beforeunload", unload);
    };
  }, [dirty, t]);
  function set<K extends keyof IdentityInput>(key: K, value: IdentityInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  function submit() {
    const parsed = identitySchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0] ?? "form")] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    save.mutate();
  }
  return (
    <div className="mx-auto max-w-xl space-y-3">
      <Link className="text-sm underline" href="/settings">{t("back")}</Link>
      <h1 className="text-xl font-semibold">{t("identity")}</h1>
      <FormField id="identity-brand" label={t("brand")} error={errors.displayName}><Input id="identity-brand" value={form.displayName} onChange={(event) => set("displayName", event.target.value)} /></FormField>
      <FormField id="identity-legal" label={t("legal")} error={errors.legalName}><Input id="identity-legal" value={form.legalName} onChange={(event) => set("legalName", event.target.value)} /></FormField>
      <FormField id="identity-email" label={t("email")} error={errors.email}><Input id="identity-email" value={form.email} onChange={(event) => set("email", event.target.value)} /></FormField>
      <FormField id="identity-phone" label={t("phone")} error={errors.phone}><Input id="identity-phone" value={form.phone} onChange={(event) => set("phone", event.target.value)} /></FormField>
      <FormField id="identity-website" label={t("website")} error={errors.website}><Input id="identity-website" value={form.website} onChange={(event) => set("website", event.target.value)} /></FormField>
      <FormField id="identity-address" label={t("address")} error={errors.line1}><Input id="identity-address" value={form.line1} onChange={(event) => set("line1", event.target.value)} /></FormField>
      <FormField id="identity-city" label={t("city")} error={errors.city}><Input id="identity-city" value={form.city} onChange={(event) => set("city", event.target.value)} /></FormField>
      <FormField id="identity-state" label={t("state")} error={errors.region}>
        <select id="identity-state" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={form.region} onChange={(event) => set("region", event.target.value)}>
          {US_STATE_CODES.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
      </FormField>
      <FormField id="identity-zip" label={t("zip")} error={errors.postalCode}><Input id="identity-zip" value={form.postalCode} onChange={(event) => set("postalCode", event.target.value)} /></FormField>
      <FormField id="identity-timezone" label={t("timezone")} error={errors.timezone}>
        <select id="identity-timezone" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={form.timezone} onChange={(event) => set("timezone", event.target.value)}>
          {US_TIMEZONES.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
        </select>
      </FormField>
      <FormField id="identity-logo" label={t("logo")} error={errors.logoName}><Input id="identity-logo" value={form.logoName} onChange={(event) => set("logoName", event.target.value)} /></FormField>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={submit}>{t("save")}</Button>
        <Button type="button" variant="outline" onClick={() => { setForm(saved); setErrors({}); setPreview(false); }}>{t("revert")}</Button>
        <Button type="button" variant="outline" onClick={() => setPreview(true)}>{t("test")}</Button>
      </div>
      {save.isSuccess ? <p>{t("saved")}</p> : null}
      {preview ? (
        <section aria-label={t("preview")} className="space-y-1 rounded-md border border-border p-3 text-sm">
          <h2 className="font-medium">{t("preview")}</h2>
          <p>{form.displayName}</p>
          <p>{form.legalName || form.displayName}</p>
          <p>{`${form.line1}, ${form.city}, ${form.region} ${form.postalCode}`}</p>
        </section>
      ) : null}
    </div>
  );
}
