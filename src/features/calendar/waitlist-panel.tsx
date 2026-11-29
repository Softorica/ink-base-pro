"use client";

import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { bookWaitlist, removeWaitlist } from "@/features/calendar/api";
import { useAddWaitlist } from "@/features/calendar/use-calendar";
import { useZodForm } from "@/hooks/use-zod-form";
import { ApiError } from "@/lib/api/client";
import { waitlistInputSchema, type CalendarView } from "@/schemas/calendar";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const fieldClass = "h-9 w-full rounded-md border border-input bg-card px-2 text-sm";

export function WaitlistPanel({ view, onClose }: { view: CalendarView; onClose: () => void }) {
  const t = useTranslations("calendar");
  const router = useRouter();
  const client = useQueryClient();
  const add = useAddWaitlist();
  const refresh = () => void client.invalidateQueries({ queryKey: ["calendar"] });
  const remove = useMutation({ mutationFn: removeWaitlist, onSuccess: refresh });
  const book = useMutation({
    mutationFn: bookWaitlist,
    onSuccess: (detail) => router.push(`/calendar/${detail.id}`),
  });
  const form = useZodForm(waitlistInputSchema, {
    defaultValues: {
      clientId: view.clients[0]?.id ?? "",
      serviceId: view.services[0]?.id ?? "",
      artistId: "",
      from: view.suggestedDate,
      to: view.suggestedDate,
    },
  });
  const message = add.error instanceof ApiError ? add.error.message : null;

  return (
    <section className="space-y-3 rounded-md border border-border p-3" aria-label={t("waitlist")}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{t("waitlist")}</h2>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("close")}
        </Button>
      </div>
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={form.handleSubmit((values) => {
          add.mutate(values);
        })}
      >
        {message ? (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            {message}
          </p>
        ) : null}
        <Select id="wait-client" label={t("client")} options={view.clients} {...form.register("clientId")} />
        <Select
          id="wait-service"
          label={t("service")}
          options={view.services.map((item) => ({ id: item.id, name: item.name }))}
          {...form.register("serviceId")}
        />
        <Select
          id="wait-artist"
          label={t("preferredArtist")}
          options={[{ id: "", name: t("noPreference") }, ...view.artists]}
          {...form.register("artistId")}
        />
        <div className="grid grid-cols-2 gap-2">
          <Field id="wait-from" label={t("from")} type="date" {...form.register("from")} />
          <Field id="wait-to" label={t("to")} type="date" {...form.register("to")} />
        </div>
        <Button type="submit" disabled={add.isPending}>
          {t("addWaitlist")}
        </Button>
      </form>
      {view.waitlist.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("waitlistEmpty")}</p>
      ) : (
        <ul className="space-y-2">
          {view.waitlist.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
              <span>
                <Link href={`/clients/${entry.clientId}`} className="underline-offset-2 hover:underline">{entry.clientName}</Link>
                {` · ${entry.serviceName} · ${entry.from} · ${t(entry.status)}`}
              </span>
              <span className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => remove.mutate(entry.id)}>
                  {t("remove")}
                </Button>
                <Button type="button" onClick={() => book.mutate(entry.id)}>
                  {t("bookFromWaitlist")}
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Field({ id, label, ...props }: { id: string; label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} className={fieldClass} {...props} />
    </div>
  );
}

function Select({
  id,
  label,
  options,
  ...props
}: { id: string; label: string; options: { id: string; name: string }[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} className={fieldClass} {...props}>
        {options.map((option) => (
          <option key={option.id || "none"} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}
