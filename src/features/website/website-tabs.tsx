"use client";

import { useTranslations } from "next-intl";

import { SectionTabs } from "@/components/shared/section-tabs";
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
      <SectionTabs
        label={t("nav")}
        className="grid min-w-0 flex-1 gap-2 sm:grid-cols-3"
        tabs={tabs.map((tab) => ({
          id: tab.id,
          label: t(tab.id),
          hint: t(`${tab.id}Hint`),
          href: tab.href,
          current: tab.id === active,
          heading: true,
        }))}
      />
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
