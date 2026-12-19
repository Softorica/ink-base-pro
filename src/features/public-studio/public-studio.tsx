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
    <article className={`max-w-full space-y-6 break-words rounded-2xl border border-border p-4 shadow-sm ${tone}`}>
      <header className="space-y-4 rounded-2xl bg-[radial-gradient(circle_at_top_left,var(--color-teal-100),transparent_55%)] p-5 dark:bg-[radial-gradient(circle_at_top_left,color-mix(in_srgb,var(--color-teal-600)_40%,transparent),transparent_55%)]">
        <div className="flex items-center gap-4">
          {view.logo ? <span role="img" aria-label={view.logo.alt} className="block size-20 shrink-0 rounded-full bg-cover ring-2 ring-white" style={{ backgroundImage: `url("${view.logo.previewUrl}")` }} /> : <span className="grid size-20 place-items-center rounded-full bg-[linear-gradient(180deg,var(--color-teal-500),var(--color-teal-600))] text-lg font-semibold text-white">{view.name.slice(0, 1)}</span>}
          <div>
            <p className={`text-sm ${muted}`}>{t("studio")}</p>
            <h1 className="text-3xl font-semibold">{view.name}</h1>
          </div>
        </div>
        {view.bio ? <p className="text-sm">{view.bio}</p> : null}
        {branches.length > 0 ? <p className={`text-sm ${muted}`}>{branches.map((branch) => branch.location).join(" · ")}</p> : null}
        {instagram ? <a className="text-sm underline" href={instagram} rel="noopener noreferrer">{t("instagram")}</a> : null}
        {view.website ? <a className="block text-sm underline" href={view.website} rel="noopener noreferrer">{view.website}</a> : null}
        <Link href={`/public/studios/${view.slug}/book`} className="inline-flex h-11 items-center rounded-lg bg-[linear-gradient(180deg,var(--color-teal-500),var(--color-teal-600))] px-5 text-sm font-medium text-white">
          {t("book")}
        </Link>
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
        <ul className="grid gap-3 sm:grid-cols-2">
          {view.services.map((service) => (
            <li key={service.id} className="rounded-lg border border-border bg-card p-3 text-sm shadow-sm">{service.name} · {service.priceLabel} · {service.durationMinutes} {t("minutes")}</li>
          ))}
        </ul>
      </section>
      <section aria-label={t("portfolio")} className="space-y-2">
        <h2 className="text-lg font-semibold">{t("portfolio")}</h2>
        {view.portfolio.length === 0 ? <p className={`text-sm ${muted}`}>{t("emptyPortfolio")}</p> : null}
        <ul className="grid gap-3 sm:grid-cols-2">
          {view.portfolio.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-lg border border-border bg-card text-sm shadow-sm">
              {item.coverUrl ? <span role="img" aria-label={item.coverName} className="block h-28 w-full bg-cover" style={{ backgroundImage: `url("${item.coverUrl}")` }} /> : null}
              <span className="block p-3">{item.title} · <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{item.category}</span> · {item.gallery}</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label={t("artists")} className="space-y-2">
        <h2 className="text-lg font-semibold">{t("artists")}</h2>
        {artists.length === 0 ? <p className={`text-sm ${muted}`}>{t("emptyArtists")}</p> : null}
        <ul className="grid gap-3 sm:grid-cols-2">{artists.map((artist) => <li key={artist.id} className="rounded-lg border border-border bg-card p-3 text-sm shadow-sm">{artist.name}</li>)}</ul>
      </section>
      <div className="flex flex-wrap gap-2">
        <Link href={`/public/studios/${view.slug}/inquire`} className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-medium">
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
