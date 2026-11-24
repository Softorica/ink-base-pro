"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StudioMissing } from "@/features/public-studio/studio-missing";
import { useAvailability, useCreateHold } from "@/features/public-booking/use-public-booking";
import { ApiError } from "@/lib/api/client";
import { validationErrors } from "@/features/onboarding/step-status";

export function BookingFlow({ slug }: { slug: string }) {
  const t = useTranslations("publicBooking");
  const router = useRouter();
  const [serviceId, setServiceId] = useState("");
  const [artistId, setArtistId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [age, setAge] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const query = useAvailability(slug, { serviceId, artistId, branchId, date });
  const hold = useCreateHold(slug);

  if (query.isLoading) {
    return <main className="mx-auto max-w-3xl p-4"><LoadingState /></main>;
  }
  if (query.error instanceof ApiError && query.error.code === "NOT_FOUND") {
    return <StudioMissing />;
  }
  if (query.isError || !query.data) {
    return <main className="mx-auto max-w-3xl p-4"><ErrorState onRetry={() => void query.refetch()} /></main>;
  }

  const view = query.data;
  const artists = view.artists.filter((artist) => !branchId || artist.branchIds.includes(branchId));
  const branches = view.branches.filter((branch) => !artistId || view.artists.find((artist) => artist.id === artistId)?.branchIds.includes(branch.id));
  const activeDate = date || view.date;

  function submit() {
    if (!age) {
      setErrors({ age: "required" });
      return;
    }
    hold.mutate(
      { serviceId, artistId, branchId, date: activeDate, time, name, email, phone, notes, age: true },
      {
        onSuccess: (saved) => router.push(`/public/studios/${slug}/book/${saved.id}`),
        onError: (error) => {
          const fields = validationErrors(error);
          if (fields) setErrors(fields);
        },
      },
    );
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <FormField id="book-service" label={t("service")} error={errors.serviceId}>
        <select id="book-service" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={serviceId} onChange={(event) => { setServiceId(event.target.value); setArtistId(""); setTime(""); }}>
          <option value="">{t("choose")}</option>
          {view.services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
        </select>
      </FormField>
      <FormField id="book-artist" label={t("artist")} error={errors.artistId}>
        <select id="book-artist" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={artistId} onChange={(event) => { setArtistId(event.target.value); setTime(""); }}>
          <option value="">{t("choose")}</option>
          {artists.map((artist) => <option key={artist.id} value={artist.id}>{artist.name}</option>)}
        </select>
      </FormField>
      <FormField id="book-branch" label={t("branch")} error={errors.branchId}>
        <select id="book-branch" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={branchId} onChange={(event) => { setBranchId(event.target.value); setTime(""); }}>
          <option value="">{t("choose")}</option>
          {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
        </select>
      </FormField>
      <FormField id="book-date" label={t("date")}>
        <Input id="book-date" type="date" value={activeDate} onChange={(event) => { setDate(event.target.value); setTime(""); }} />
      </FormField>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">{t("slots")}</legend>
        {view.slots.length === 0 ? <p className="text-sm text-muted-foreground">{t("emptySlots")}</p> : null}
        <div className="flex flex-wrap gap-2">
          {view.slots.map((slot) => (
            <label key={slot.time} className="flex items-center gap-2 rounded-md border border-border px-2 py-1 text-sm">
              <input type="radio" name="slot" value={slot.time} checked={time === slot.time} onChange={() => setTime(slot.time)} />
              {slot.time}
            </label>
          ))}
        </div>
      </fieldset>
      <FormField id="book-name" label={t("name")} error={errors.name}><Input id="book-name" value={name} onChange={(event) => setName(event.target.value)} /></FormField>
      <FormField id="book-email" label={t("email")} error={errors.email}><Input id="book-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></FormField>
      <FormField id="book-phone" label={t("phone")} error={errors.phone}><Input id="book-phone" value={phone} onChange={(event) => setPhone(event.target.value)} /></FormField>
      <FormField id="book-notes" label={t("notes")}><Input id="book-notes" value={notes} onChange={(event) => setNotes(event.target.value)} /></FormField>
      <label className="flex items-center gap-2 text-sm" htmlFor="book-age">
        <input id="book-age" type="checkbox" className="size-4" checked={age} onChange={(event) => setAge(event.target.checked)} />
        {t("age")}
      </label>
      {errors.age ? <p className="text-sm text-destructive">{t("age")}</p> : null}
      <Button type="button" disabled={hold.isPending} onClick={submit}>{t("hold")}</Button>
    </main>
  );
}
