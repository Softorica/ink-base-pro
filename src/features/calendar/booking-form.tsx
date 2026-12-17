"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateBooking } from "@/features/calendar/use-calendar";
import { useZodForm } from "@/hooks/use-zod-form";
import { ApiError } from "@/lib/api/client";
import { createBookingSchema, type CalendarView, type CreateBookingInput } from "@/schemas/calendar";

const fieldClass = "h-9 w-full rounded-md border border-input bg-card px-2 text-sm";

export function BookingForm({
  view,
  initial,
  onClose,
  onBooked,
}: {
  view: CalendarView;
  initial?: CreateBookingInput;
  onClose: () => void;
  onBooked?: (id: string) => void;
}) {
  const t = useTranslations("calendar");
  const router = useRouter();
  const create = useCreateBooking();
  const form = useZodForm(createBookingSchema, {
    defaultValues: initial ?? {
      clientId: view.clients[0]?.id ?? "",
      serviceId: view.services[0]?.id ?? "",
      artistId: view.artists[0]?.id ?? "",
      date: view.suggestedDate,
      time: "16:30",
      station: "Chair 1",
      notes: "",
      waitlistId: "",
    },
  });

  const message = create.error instanceof ApiError ? create.error.message : null;
  const serviceId = form.watch("serviceId");
  const allowed = new Set(view.offers.find((item) => item.serviceId === serviceId)?.artistIds ?? view.artists.map((item) => item.id));
  const artists = view.artists.filter((item) => allowed.has(item.id));
  const serviceField = form.register("serviceId");

  return (
    <div role="dialog" aria-modal="true" aria-label={t("newBooking")}>
    <form
      aria-label={t("newBooking")}
      className="grid gap-3 rounded-md border border-border bg-muted/40 p-3 sm:grid-cols-2"
      onSubmit={form.handleSubmit((values) => {
        create.mutate({ ...values, waitlistId: values.waitlistId ?? "" }, {
          onSuccess: (detail) => {
            if (onBooked) {
              onBooked(detail.id);
              return;
            }
            router.push(`/calendar/${detail.id}`);
          },
        });
      })}
    >
      <h2 className="text-sm font-semibold sm:col-span-2">{t("newBooking")}</h2>
      {message ? (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          {message}
        </p>
      ) : null}
      <SelectField id="booking-client" label={t("client")} options={view.clients} {...form.register("clientId")} />
      <SelectField
        id="booking-service"
        label={t("service")}
        options={view.services.map((item) => ({ id: item.id, name: item.name }))}
        {...serviceField}
        onChange={(event) => {
          void serviceField.onChange(event);
          const next = view.offers.find((item) => item.serviceId === event.target.value)?.artistIds ?? [];
          if (next.length > 0 && !next.includes(form.getValues("artistId"))) {
            form.setValue("artistId", next[0] ?? "");
          }
        }}
      />
      <SelectField id="booking-artist" label={t("artist")} options={artists} {...form.register("artistId")} />
      <SelectField
        id="booking-station"
        label={t("station")}
        options={[
          { id: "Chair 1", name: "Chair 1" },
          { id: "Chair 2", name: "Chair 2" },
        ]}
        {...form.register("station")}
      />
      <Field id="booking-date" label={t("date")} type="date" {...form.register("date")} />
      <Field id="booking-time" label={t("time")} type="time" {...form.register("time")} />
      <div className="sm:col-span-2">
        <Label htmlFor="booking-notes">{t("notes")}</Label>
        <textarea id="booking-notes" className={`${fieldClass} mt-1.5 h-16 py-2`} {...form.register("notes")} />
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" disabled={create.isPending}>
          {t("create")}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("close")}
        </Button>
      </div>
    </form>
    </div>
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

function SelectField({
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
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}
