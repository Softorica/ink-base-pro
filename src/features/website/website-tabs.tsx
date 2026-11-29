"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { can, type Permission } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

const TABS = [
  { id: "profile", href: "/profile", permission: "studio.services" },
  { id: "portfolio", href: "/portfolio", permission: "studio.portfolio" },
  { id: "embed", href: "/embed", permission: "studio.services" },
] as const satisfies readonly { id: "profile" | "portfolio" | "embed"; href: string; permission: Permission }[];

export function WebsiteTabs({
  active,
  slug,
  published,
}: {
  active: (typeof TABS)[number]["id"];
  slug: string;
  published: boolean;
}) {
  const t = useTranslations("website");
  const role = useSessionStore((state) => state.role);
  const tabs = TABS.filter((tab) => can(role, tab.permission));
  const open = published && slug.length > 0;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <nav aria-label={t("nav")} className="grid min-w-0 flex-1 gap-2 sm:grid-cols-3">
        {tabs.map((tab) => {
          const current = tab.id === active;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={current ? "page" : undefined}
              className={`min-w-0 rounded-md border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${current ? "border-primary bg-muted/40" : "border-border"}`}
            >
              {current ? <h1 className="text-sm font-semibold">{t(tab.id)}</h1> : <span className="block text-sm font-semibold">{t(tab.id)}</span>}
              <span className="mt-1 block text-xs text-muted-foreground">{t(`${tab.id}Hint`)}</span>
            </Link>
          );
        })}
      </nav>
      <div className="min-w-0 space-y-1 sm:max-w-48">
        {open ? (
          <Button asChild variant="outline">
            <a href={`/public/studios/${slug}`} target="_blank" rel="noopener noreferrer">{t("viewPublic")}</a>
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled>{t("viewPublic")}</Button>
        )}
        {open ? null : <p className="text-xs text-muted-foreground">{t("unpublished")}</p>}
      </div>
    </div>
  );
}
