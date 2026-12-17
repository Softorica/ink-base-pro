"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FormField } from "@/components/shared/form-field";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { defaultHours, WEEKDAYS, type BranchHours } from "@/schemas/branch";
import { useSessionStore } from "@/stores/session-store";

type View = {
  userId: string;
  name: string;
  bio: string;
  specialties: string;
  photoName: string;
  commissionRateBps: number;
  hours: BranchHours;
  leaves: { id: string; from: string; to: string; reason: string; status: string }[];
};

export function ArtistScreen({ userId }: { userId: string }) {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const query = useQuery({
    queryKey: ["team", userId],
    queryFn: () => apiRequest<View>(`/team/members/${userId}`).then((result) => result.data),
  });
  if (!can(role, "studio.identity", organizationId)) {
    return <PermissionDenied />;
  }
  return <AdminQuery query={query}>{(view) => <Profile userId={userId} view={view} />}</AdminQuery>;
}

function Profile({ userId, view }: { userId: string; view: View }) {
  const t = useTranslations("team");
  const client = useQueryClient();
  const [bio, setBio] = useState(view.bio);
  const [specialties, setSpecialties] = useState(view.specialties);
  const [photoName, setPhotoName] = useState(view.photoName);
  const [rate, setRate] = useState(String(view.commissionRateBps / 100));
  const [hours, setHours] = useState(view.hours ?? defaultHours());
  const [from, setFrom] = useState("2026-12-22");
  const [to, setTo] = useState("2026-12-22");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const refresh = () => void client.invalidateQueries({ queryKey: ["team", userId] });
  const save = useMutation({
    mutationFn: () => apiRequest(`/team/members/${userId}`, { method: "POST", body: { intent: "profile", bio, specialties, photoName, hours, commissionRateBps: Math.round(Number(rate) * 100) } }),
    onSuccess: refresh,
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  const leave = useMutation({
    mutationFn: () => apiRequest(`/team/members/${userId}/leave`, { method: "POST", body: { from, to, reason } }),
    onSuccess: refresh,
    onError: (reason) => setError(reason instanceof ApiError ? reason.message : ""),
  });
  const decide = useMutation({
    mutationFn: (input: { id: string; status: "approved" | "rejected" }) => apiRequest(`/team/leaves/${input.id}`, { method: "POST", body: { status: input.status } }),
    onSuccess: refresh,
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
      <h1 className="text-xl font-semibold">{view.name}</h1>
      {error ? <p role="alert">{error}</p> : null}
      <FormField id="artist-bio" label={t("bio")}><Input id="artist-bio" value={bio} onChange={(event) => setBio(event.target.value)} /></FormField>
      <FormField id="artist-specialties" label={t("specialties")}><Input id="artist-specialties" value={specialties} onChange={(event) => setSpecialties(event.target.value)} /></FormField>
      <FormField id="artist-photo" label={t("photo")}><Input id="artist-photo" value={photoName} onChange={(event) => setPhotoName(event.target.value)} /></FormField>
      <FormField id="artist-rate" label={t("commission")}><Input id="artist-rate" value={rate} onChange={(event) => setRate(event.target.value)} /></FormField>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">{t("shifts")}</legend>
        {WEEKDAYS.map((day) => (
          <div key={day} className="grid grid-cols-[5rem_1fr_1fr] gap-2">
            <span className="text-sm">{day}</span>
            <Input aria-label={`${day} opens`} type="time" value={hours[day].open} onChange={(event) => setHours({ ...hours, [day]: { ...hours[day], open: event.target.value } })} />
            <Input aria-label={`${day} closes`} type="time" value={hours[day].close} onChange={(event) => setHours({ ...hours, [day]: { ...hours[day], close: event.target.value } })} />
          </div>
        ))}
      </fieldset>
      <Button type="button" onClick={() => save.mutate()}>{t("save")}</Button>
      <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); leave.mutate(); }}>
        <h2 className="font-medium">{t("leave")}</h2>
        <FormField id="leave-from" label={t("from")}><Input id="leave-from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></FormField>
        <FormField id="leave-to" label={t("to")}><Input id="leave-to" type="date" value={to} onChange={(event) => setTo(event.target.value)} /></FormField>
        <FormField id="leave-reason" label={t("reason")}><Input id="leave-reason" value={reason} onChange={(event) => setReason(event.target.value)} /></FormField>
        <Button type="submit">{t("addLeave")}</Button>
      </form>
      <ul className="space-y-2 text-sm">
        {view.leaves.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-2">
            <span>{`${item.from} – ${item.to} · ${item.reason} · ${item.status}`}</span>
            {item.status === "pending" ? <Button type="button" onClick={() => decide.mutate({ id: item.id, status: "approved" })}>{t("approve")}</Button> : null}
            {item.status === "pending" ? <Button type="button" variant="outline" onClick={() => decide.mutate({ id: item.id, status: "rejected" })}>{t("reject")}</Button> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
