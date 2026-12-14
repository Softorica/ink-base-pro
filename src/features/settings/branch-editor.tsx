"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";
import { US_STATE_CODES } from "@/lib/constants/us-states";
import { defaultHours, hoursSchema, WEEKDAYS } from "@/schemas/branch";
import { branchInputSchema } from "@/schemas/onboarding";

const listSchema = z.object({
  limit: z.number(),
  used: z.number(),
  services: z.array(z.object({ id: z.string(), name: z.string() })),
  staff: z.array(z.object({ id: z.string(), name: z.string() })),
  branches: z.array(z.object({
    id: z.string(),
    name: z.string(),
    timezone: z.string(),
    line1: z.string(),
    city: z.string(),
    region: z.string(),
    postalCode: z.string(),
    appointmentPolicy: z.string(),
    hours: hoursSchema,
    status: z.string(),
  })),
});

type Draft = {
  name: string;
  line1: string;
  city: string;
  region: string;
  postalCode: string;
  timezone: string;
  appointmentPolicy: string;
  hours: ReturnType<typeof defaultHours>;
};

const blank: Draft = {
  name: "",
  line1: "",
  city: "",
  region: "WA",
  postalCode: "",
  timezone: "America/Los_Angeles",
  appointmentPolicy: "Booked appointments only.",
  hours: defaultHours(),
};

export function BranchEditor({ id }: { id?: string }) {
  const t = useTranslations("settings");
  const query = useQuery({
    queryKey: ["settings", "branches"],
    queryFn: () => apiRequest("/settings/branches").then((result) => listSchema.parse(result.data)),
  });
  return (
    <AdminQuery query={query}>
      {(view) => {
        const current = view.branches.find((item) => item.id === id);
        if (id && !current) {
          return <p>{t("missing")}</p>;
        }
        if (!id && view.used >= view.limit) {
          return (
            <div className="space-y-3">
              <h1 className="text-xl font-semibold">{t("add")}</h1>
              <p role="alert">{t("quota")}</p>
              <Link className="underline" href="/subscription">{t("upgrade")}</Link>
            </div>
          );
        }
        return <Editor key={current?.id ?? "new"} id={id} initial={current ? { ...current, hours: current.hours } : blank} services={view.services} staff={view.staff} />;
      }}
    </AdminQuery>
  );
}

function toggle(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

function Editor({
  id,
  initial,
  services,
  staff,
}: {
  id?: string;
  initial: Draft;
  services: { id: string; name: string }[];
  staff: { id: string; name: string }[];
}) {
  const t = useTranslations("settings");
  const client = useQueryClient();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [staffIds, setStaffIds] = useState<string[]>([]);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [from, setFrom] = useState("2026-12-24");
  const [to, setTo] = useState("2026-12-24");
  const [reason, setReason] = useState("");
  const save = useMutation({
    mutationFn: (intent: "preview" | "activate" | "save" | "closure") => {
      const path = id ? `/settings/branches/${id}` : "/settings/branches";
      const body = intent === "closure" ? { intent, from, to, reason } : { intent, ...form, staffIds, serviceIds };
      return apiRequest<{ summary?: string; servicesWarning?: boolean }>(path, { method: "POST", body });
    },
    onSuccess: (result, intent) => {
      setErrors({});
      if (intent === "preview") {
        setSummary(result.data.summary ?? "");
        return;
      }
      setSummary("");
      void client.invalidateQueries({ queryKey: ["settings", "branches"] });
      void client.invalidateQueries({ queryKey: ["memberships"] });
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(Object.fromEntries(Object.entries(error.fields).map(([key, value]) => [key, value[0] ?? "required"])));
      }
    },
  });
  function submit(intent: "preview" | "activate" | "save") {
    const parsed = branchInputSchema.safeParse({ ...form, id: id ?? "new" });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0] ?? "form")] = issue.message;
      }
      setErrors(next);
      return;
    }
    save.mutate(intent);
  }
  return (
    <div className="mx-auto max-w-xl space-y-3">
      <Link className="text-sm underline" href="/settings/branches">{t("branches")}</Link>
      <h1 className="text-xl font-semibold">{id ? form.name : t("add")}</h1>
      {!id && (services.length === 0 || staffIds.length === 0 || serviceIds.length === 0) ? <p role="alert">{services.length === 0 ? t("noServices") : t("noneChosen")}</p> : null}
      <FormField id="branch-name" label={t("branchName")} error={errors.name}><Input id="branch-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></FormField>
      <FormField id="branch-address" label={t("address")} error={errors.line1}><Input id="branch-address" value={form.line1} onChange={(event) => setForm({ ...form, line1: event.target.value })} /></FormField>
      <FormField id="branch-city" label={t("city")} error={errors.city}><Input id="branch-city" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} /></FormField>
      <FormField id="branch-state" label={t("state")} error={errors.region}>
        <select id="branch-state" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })}>
          {US_STATE_CODES.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
      </FormField>
      <FormField id="branch-zip" label={t("zip")} error={errors.postalCode}><Input id="branch-zip" value={form.postalCode} onChange={(event) => setForm({ ...form, postalCode: event.target.value })} /></FormField>
      <FormField id="branch-timezone" label={t("timezone")} error={errors.timezone}><Input id="branch-timezone" list="us-timezones" value={form.timezone} onChange={(event) => setForm({ ...form, timezone: event.target.value })} /></FormField>
      <datalist id="us-timezones"><option value="America/Los_Angeles" /><option value="America/Chicago" /><option value="America/New_York" /></datalist>
      <FormField id="branch-policy" label={t("policy")} error={errors.appointmentPolicy}><Input id="branch-policy" value={form.appointmentPolicy} onChange={(event) => setForm({ ...form, appointmentPolicy: event.target.value })} /></FormField>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">{t("hours")}</legend>
        {WEEKDAYS.map((day) => (
          <div key={day} className="grid grid-cols-[4rem_1fr_1fr] items-center gap-2 text-sm">
            <span>{t(day)}</span>
            <Input aria-label={`${t(day)} ${t("opens")}`} type="time" value={form.hours[day].open} onChange={(event) => setForm({ ...form, hours: { ...form.hours, [day]: { ...form.hours[day], open: event.target.value } } })} />
            <Input aria-label={`${t(day)} ${t("closes")}`} type="time" value={form.hours[day].close} onChange={(event) => setForm({ ...form, hours: { ...form.hours, [day]: { ...form.hours[day], close: event.target.value } } })} />
          </div>
        ))}
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium">{t("staffLabel")}</legend>
        {staff.map((person) => (
          <label key={person.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={staffIds.includes(person.id)} onChange={() => setStaffIds(toggle(staffIds, person.id))} />
            {person.name}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium">{t("services")}</legend>
        {services.map((service) => (
          <label key={service.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={serviceIds.includes(service.id)} onChange={() => setServiceIds(toggle(serviceIds, service.id))} />
            {service.name}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        {!id ? <Button type="button" variant="outline" onClick={() => submit("preview")}>{t("previewAction")}</Button> : null}
        {!id ? <Button type="button" onClick={() => submit("activate")}>{t("activate")}</Button> : null}
        {id ? <Button type="button" onClick={() => submit("save")}>{t("save")}</Button> : null}
      </div>
      {summary ? <section aria-label={t("previewTitle")}><h2 className="font-medium">{t("previewTitle")}</h2><p>{summary}</p></section> : null}
      {save.isSuccess && !summary ? <p>{t("saved")}</p> : null}
      {id ? (
        <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); save.mutate("closure"); }}>
          <h2 className="font-medium">{t("closure")}</h2>
          <FormField id="closure-from" label={t("from")} error={errors.from}><Input id="closure-from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></FormField>
          <FormField id="closure-to" label={t("to")} error={errors.to}><Input id="closure-to" type="date" value={to} onChange={(event) => setTo(event.target.value)} /></FormField>
          <FormField id="closure-reason" label={t("reason")} error={errors.reason}><Input id="closure-reason" value={reason} onChange={(event) => setReason(event.target.value)} /></FormField>
          <Button type="submit">{t("addClosure")}</Button>
        </form>
      ) : null}
    </div>
  );
}
