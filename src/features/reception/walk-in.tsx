"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookingForm } from "@/features/calendar/booking-form";
import { useCalendar } from "@/features/calendar/use-calendar";
import { useCreateClient } from "@/features/clients/use-clients";
import { ApiError } from "@/lib/api/client";

const empty = { displayName: "", email: "", phone: "", preferences: "", notes: "", tags: "", photos: false, photoConsent: false, outreach: false, outreachConsent: false };

export function WalkIn() {
  const t = useTranslations("reception");
  const calendar = useCalendar("");
  const create = useCreateClient();
  const client = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [clientId, setClientId] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [alert, setAlert] = useState("");
  const view = calendar.data;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const id = await create.mutateAsync({ ...empty, displayName: name, email, phone });
      await client.refetchQueries({ queryKey: ["calendar"] });
      setClientId(id);
      setAlert("");
    } catch (error) {
      setAlert(error instanceof ApiError ? error.message : t("empty"));
    }
  }

  return (
    <section aria-label={t("walkIn")} className="space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm">
      <h2 className="text-base font-semibold">{t("walkIn")}</h2>
      {alert ? <p role="alert" className="text-sm text-destructive">{alert}</p> : null}
      {bookingId ? (
        <p role="status" className="text-sm">
          {t("booked", { name })} <Link href={`/calendar/${bookingId}`}>{t("openBooking")}</Link>{" "}
          <Link href={`/payments/new?booking=${bookingId}`}>{t("collectCash")}</Link>
        </p>
      ) : null}
      {!clientId ? (
        <form aria-label={t("walkIn")} className="grid gap-3 border-0 bg-transparent p-0 shadow-none sm:grid-cols-2" onSubmit={(event) => void onSubmit(event)}>
          <Field id="walk-in-name" label={t("clientName")} value={name} onChange={setName} />
          <Field id="walk-in-email" label={t("email")} type="email" value={email} onChange={setEmail} />
          <Field id="walk-in-phone" label={t("phone")} value={phone} onChange={setPhone} />
          <div className="sm:col-span-2">
            <Button type="submit" disabled={create.isPending}>{t("createClient")}</Button>
          </div>
        </form>
      ) : null}
      {clientId && view ? (
        <BookingForm
          view={view}
          initial={{
            clientId,
            serviceId: view.services[0]?.id ?? "",
            artistId: view.artists[0]?.id ?? "",
            date: view.suggestedDate,
            time: "14:00",
            station: "Chair 1",
            notes: "",
            waitlistId: "",
          }}
          onClose={() => setClientId("")}
          onBooked={(id) => {
            setBookingId(id);
            void client.invalidateQueries({ queryKey: ["reception"] });
          }}
        />
      ) : null}
    </section>
  );
}

function Field({ id, label, value, onChange, type = "text" }: { id: string; label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} required />
    </div>
  );
}
