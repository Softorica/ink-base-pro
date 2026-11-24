"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { imageFromFile } from "@/features/profile/image-file";
import { PortfolioEditor } from "@/features/profile/portfolio-editor";
import { useProfile, useSaveProfile } from "@/features/profile/use-profile";
import { ApiError } from "@/lib/api/client";
import { validationErrors } from "@/features/onboarding/step-status";
import { firstIssues } from "@/lib/zod-issues";
import { profileInputSchema, type ProfileInput } from "@/schemas/onboarding";
import type { ProfileView } from "@/schemas/studio-profile";

export function ProfileScreen() {
  const query = useProfile();
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <ProfileForm view={query.data} />;
}

function ProfileForm({ view }: { view: ProfileView }) {
  const t = useTranslations("profile");
  const forms = useTranslations("forms");
  const save = useSaveProfile();
  const [value, setValue] = useState(view.profile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  function persist(next: ProfileInput) {
    const parsed = profileInputSchema.safeParse(next);
    if (!parsed.success) {
      setErrors(firstIssues(parsed.error));
      return;
    }
    setErrors({});
    setValue(parsed.data);
    save.mutate(parsed.data, {
      onSuccess: (profile) => setNotice(profile.published ? t("published") : t("saved")),
      onError: (error) => {
        const fields = validationErrors(error);
        if (fields) {
          setErrors(fields);
        }
      },
    });
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("summary")}</p>
      </header>
      {notice ? <p className="text-sm">{notice}</p> : null}
      <FormField id="profile-title" label={t("studioTitle")} error={errors.title}>
        <Input id="profile-title" value={value.title} onChange={(event) => setValue({ ...value, title: event.target.value })} />
      </FormField>
      <FormField id="profile-slug" label={forms("slug")} error={errors.slug}>
        <Input id="profile-slug" value={value.slug} aria-invalid={Boolean(errors.slug)} onChange={(event) => setValue({ ...value, slug: event.target.value })} />
      </FormField>
      <FormField id="profile-bio" label={forms("bio")} error={errors.bio}>
        <textarea id="profile-bio" className="h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={value.bio} onChange={(event) => setValue({ ...value, bio: event.target.value })} />
      </FormField>
      <FormField id="profile-instagram" label={t("instagram")} error={errors.instagram}>
        <Input id="profile-instagram" value={value.instagram} onChange={(event) => setValue({ ...value, instagram: event.target.value })} />
      </FormField>
      <FormField id="profile-website" label={forms("website")} error={errors.website}>
        <Input id="profile-website" value={value.website} onChange={(event) => setValue({ ...value, website: event.target.value })} />
      </FormField>
      <FormField id="profile-logo" label={forms("logo")}>
        <input id="profile-logo" className="block w-full max-w-full text-sm" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            setValue({ ...value, logo: imageFromFile(file) });
          }
        }} />
      </FormField>
      {value.logo ? <span role="img" aria-label={value.logo.alt} className="block h-16 w-16 rounded-md bg-cover" style={{ backgroundImage: `url("${value.logo.previewUrl}")` }} /> : null}
      <FormField id="profile-photos" label={t("photos")}>
        <input id="profile-photos" className="block w-full max-w-full text-sm" type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          setValue({ ...value, photos: [...value.photos, ...files.map(imageFromFile)] });
        }} />
      </FormField>
      <ul className="flex flex-wrap gap-2">
        {value.photos.map((photo) => (
          <li key={photo.id}><span role="img" aria-label={photo.alt} className="block h-16 w-16 rounded-md bg-cover" style={{ backgroundImage: `url("${photo.previewUrl}")` }} /></li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">{t("imageNote")}</p>
      <section aria-label={t("services")} className="space-y-1">
        <h2 className="text-sm font-semibold">{t("services")}</h2>
        {view.services.length === 0 ? <p className="text-sm text-muted-foreground">{t("noServices")}</p> : null}
        <ul>{view.services.map((item) => <li key={item.id} className="text-sm">{item.name}</li>)}</ul>
      </section>
      <section aria-label={t("artists")} className="space-y-1">
        <h2 className="text-sm font-semibold">{t("artists")}</h2>
        <ul>{view.artists.map((item) => <li key={item.id} className="text-sm">{item.name}</li>)}</ul>
      </section>
      <PortfolioEditor value={value} onChange={persist} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={save.isPending} onClick={() => persist({ ...value, published: true })}>{t("publish")}</Button>
        <Button type="button" variant="outline" disabled={save.isPending} onClick={() => persist({ ...value, published: false })}>{t("save")}</Button>
      </div>
    </div>
  );
}
