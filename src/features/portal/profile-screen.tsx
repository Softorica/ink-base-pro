"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";

import { usePortalMutation, usePortalQuery } from "./api";

type Profile = { displayName: string; email: string; phone: string; photos: boolean; outreach: boolean };

export function ProfileScreen() {
  const t = useTranslations("portal");
  const query = usePortalQuery<Profile>(["profile"], "/portal/profile");
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  return <Editor initial={query.data} />;
}

function Editor({ initial }: { initial: Profile }) {
  const t = useTranslations("portal");
  const save = usePortalMutation<Profile>("/portal/profile", ["profile"]);
  const [phone, setPhone] = useState(initial.phone);
  const [photos, setPhotos] = useState(initial.photos);
  const [outreach, setOutreach] = useState(initial.outreach);
  const message = save.error instanceof ApiError ? save.error.message : "";
  return (
    <form className="mx-auto max-w-xl space-y-3" onSubmit={(event) => { event.preventDefault(); save.mutate({ phone, photos, outreach }); }}>
      <h1 className="text-xl font-semibold">{t("profile")}</h1>
      <p>{initial.displayName}</p>
      <p className="text-sm text-muted-foreground">{initial.email}</p>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {save.isSuccess ? <p>{t("saved")}</p> : null}
      <Label htmlFor="profile-phone">{t("phone")}</Label>
      <Input id="profile-phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
      <label className="flex items-center gap-2 text-sm"><input id="profile-photos" type="checkbox" checked={photos} onChange={(event) => setPhotos(event.target.checked)} /> {t("photos")}</label>
      <label className="flex items-center gap-2 text-sm"><input id="profile-outreach" type="checkbox" checked={outreach} onChange={(event) => setOutreach(event.target.checked)} /> {t("outreach")}</label>
      <Button type="submit" disabled={save.isPending}>{t("save")}</Button>
    </form>
  );
}
