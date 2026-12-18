"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Calendar } from "lucide-react";

import { ART_NAMES, StudioArt } from "@/components/illustrations/studio-art";
import { DataToolbar } from "@/components/shared/data-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { InfoBanner } from "@/components/shared/info-banner";
import { PageHeader } from "@/components/shared/page-header";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { InitialAvatar } from "@/components/shared/initial-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Table } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useThemeStore } from "@/stores/theme-store";
import { GalleryFields } from "@/features/design-system/gallery-fields";
import { GalleryOverlays } from "@/features/design-system/gallery-overlays";

export function DesignGallery() {
  const t = useTranslations("design");
  const setTheme = useThemeStore((state) => state.setTheme);
  const [query, setQuery] = useState("");
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <PageHeader
        title={t("title")}
        description={t("description")}
        breadcrumbLabel={t("breadcrumb")}
        breadcrumbs={[{ label: t("home"), href: "/" }, { label: t("title") }]}
        actions={(
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setTheme("light")}>{t("light")}</Button>
            <Button type="button" variant="outline" onClick={() => setTheme("dark")}>{t("dark")}</Button>
          </div>
        )}
      />
      <SectionCard title={t("buttons")}>
        <div className="flex flex-wrap gap-2">
          <Button type="button">{t("primary")}</Button>
          <Button type="button" variant="secondary">{t("secondary")}</Button>
          <Button type="button" variant="outline">{t("secondary")}</Button>
          <Button type="button" variant="ghost">{t("ghost")}</Button>
          <Button type="button" variant="destructive">{t("destructive")}</Button>
          <Button type="button" size="icon" aria-label={t("icon")}>+</Button>
          <Button type="button" loading>{t("loading")}</Button>
        </div>
      </SectionCard>
      <GalleryFields />
      <SectionCard title={t("cards")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard icon={<Calendar className="size-4" />} label={t("statLabel")} value={t("statValue")} caption={t("statCaption")} />
          <InfoBanner tone="info">{t("banner")}</InfoBanner>
          <InfoBanner tone="success">{t("banner")}</InfoBanner>
          <InfoBanner tone="warning">{t("banner")}</InfoBanner>
          <InfoBanner tone="danger">{t("banner")}</InfoBanner>
        </div>
      </SectionCard>
      <DataToolbar label={t("search")} query={query} onQuery={setQuery} actions={<Button type="button">{t("search")}</Button>} />
      <SectionCard title={t("status")}>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="confirmed" label={t("confirmed")} />
          <Badge>{t("status")}</Badge>
          <InitialAvatar name="Harbor" />
          <Progress value={40} label={t("progress")} />
          <Skeleton className="h-8 w-24" />
        </div>
      </SectionCard>
      <SectionCard title={t("tabs")}>
        <Tabs defaultValue="one">
          <TabsList variant="pill" aria-label={t("pill")}>
            <TabsTrigger value="one">{t("one")}</TabsTrigger>
            <TabsTrigger value="two">{t("two")}</TabsTrigger>
          </TabsList>
          <TabsContent value="one">{t("one")}</TabsContent>
          <TabsContent value="two">{t("two")}</TabsContent>
        </Tabs>
        <Tabs defaultValue="one">
          <TabsList variant="underline" aria-label={t("underline")}>
            <TabsTrigger value="one">{t("one")}</TabsTrigger>
            <TabsTrigger value="two">{t("two")}</TabsTrigger>
          </TabsList>
          <TabsContent value="one">{t("one")}</TabsContent>
          <TabsContent value="two">{t("two")}</TabsContent>
        </Tabs>
      </SectionCard>
      <SectionCard title={t("table")}>
        <Table>
          <thead><tr><th>{t("name")}</th><th>{t("choice")}</th></tr></thead>
          <tbody><tr><td>{t("one")}</td><td>{t("two")}</td></tr></tbody>
        </Table>
      </SectionCard>
      <SectionCard title={t("overlays")}><GalleryOverlays /></SectionCard>
      <div className="grid gap-3 sm:grid-cols-3">
        {ART_NAMES.map((name) => <div key={name} className="rounded-lg border border-border p-3"><StudioArt name={name} /></div>)}
      </div>
      <EmptyState art="search" />
      <ErrorState onRetry={() => undefined} />
      <PermissionDenied />
    </main>
  );
}
