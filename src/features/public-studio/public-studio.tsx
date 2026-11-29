"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import type { PublicStudioView } from "@/schemas/public-studio";

export function PublicStudio({
  view,
  theme,
  branchId,
}: {
  view: PublicStudioView;
  theme: "dark" | "light";
  branchId: string;
}) {
  const t = useTranslations("publicSite");
  const selected = view.branches.filter((branch) => branch.id === branchId);
  const branches = selected.length > 0 ? selected : view.branches;
  const branchIds = new Set(branches.map((branch) => branch.id));
  const artists = view.artists.filter((artist, index, list) => branchIds.has(artist.branchId) && list.findIndex((item) => item.id === artist.id) === index);
  const tone = theme === "light" ? "bg-white text-zinc-900" : "bg-card text-card-foreground";
  const muted = theme === "light" ? "text-zinc-600" : "text-muted-foreground";
  const instagram = instagramHref(view.instagram);

  return (
    <article className={`max-w-full space-y-6 break-words rounded-md border border-border p-4 ${tone}`}>
      <header className="space-y-2">
        <p className={`text-sm ${muted}`}>{t("studio")}</p>
        <h1 className="text-2xl font-semibold">{view.name}</h1>
        {view.bio ? <p className="text-sm">{view.bio}</p> : null}
        {view.logo ? <span role="img" aria-label={view.logo.alt} className="block h-16 w-16 rounded-md bg-cover" style={{ backgroundImage: `url("${view.logo.previewUrl}")` }} /> : null}
        {branches.length > 0 ? <p className={`text-sm ${muted}`}>{branches.map((branch) => branch.location).join(" · ")}</p> : null}
        {instagram ? <a className="text-sm underline" href={instagram} rel="noopener noreferrer">{t("instagram")}</a> : null}
        {view.website ? <a className="block text-sm underline" href={view.website} rel="noopener noreferrer">{view.website}</a> : null}
      </header>
      {view.photos.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {view.photos.map((photo) => (
            <li key={photo.id}><span role="img" aria-label={photo.alt} className="block h-16 w-16 rounded-md bg-cover" style={{ backgroundImage: `url("${photo.previewUrl}")` }} /></li>
          ))}
        </ul>
      ) : null}
      <section aria-label={t("services")} className="space-y-2">
        <h2 className="text-lg font-semibold">{t("services")}</h2>
        {view.services.length === 0 ? <p className={`text-sm ${muted}`}>{t("emptyServices")}</p> : null}
        <ul className="space-y-1">
          {view.services.map((service) => (
            <li key={service.id} className="text-sm">{service.name} · {service.priceLabel} · {service.durationMinutes} {t("minutes")}</li>
          ))}
        </ul>
      </section>
      <section aria-label={t("portfolio")} className="space-y-2">
        <h2 className="text-lg font-semibold">{t("portfolio")}</h2>
        {view.portfolio.length === 0 ? <p className={`text-sm ${muted}`}>{t("emptyPortfolio")}</p> : null}
        <ul className="space-y-2">
          {view.portfolio.map((item) => (
            <li key={item.id} className="text-sm">
              {item.coverUrl ? <span role="img" aria-label={item.coverName} className="mb-1 block h-16 w-16 rounded-md bg-cover" style={{ backgroundImage: `url("${item.coverUrl}")` }} /> : null}
              {item.title} · {item.category} · {item.gallery}
            </li>
          ))}
        </ul>
      </section>
      <section aria-label={t("artists")} className="space-y-2">
        <h2 className="text-lg font-semibold">{t("artists")}</h2>
        {artists.length === 0 ? <p className={`text-sm ${muted}`}>{t("emptyArtists")}</p> : null}
        <ul>{artists.map((artist) => <li key={artist.id} className="text-sm">{artist.name}</li>)}</ul>
      </section>
      <div className="flex flex-wrap gap-2">
        <Link href={`/public/studios/${view.slug}/book`} className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">
          {t("book")}
        </Link>
        <Link href={`/public/studios/${view.slug}/inquire`} className="inline-flex h-9 items-center rounded-md border border-border px-4 text-sm font-medium">
          {t("inquire")}
        </Link>
      </div>
    </article>
  );
}

function instagramHref(value: string) {
  if (!value) {
    return "";
  }
  if (value.startsWith("https://")) {
    return value;
  }
  return `https://instagram.com/${value.replace(/^@/, "")}`;
}
