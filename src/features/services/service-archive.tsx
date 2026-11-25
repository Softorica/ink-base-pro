"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useArchiveService, useRestoreService } from "@/features/services/use-services";

export function ServiceArchive({ serviceId, futureBookings, archived }: { serviceId: string; futureBookings: number; archived: boolean }) {
  const t = useTranslations("catalog");
  const archive = useArchiveService(serviceId);
  const restore = useRestoreService(serviceId);
  const [confirming, setConfirming] = useState(false);

  return (
    <section aria-labelledby="archive-heading" className="space-y-3 rounded-md border border-border p-3">
      <h2 id="archive-heading" className="text-sm font-semibold">{t("archiveTitle")}</h2>
      {archived ? <p>{t("status.archived")}</p> : null}
      {confirming && !archived ? (
        <p role="alert" className="text-sm text-destructive">{t("archiveWarning", { count: futureBookings })}</p>
      ) : null}
      {archived ? (
        <Button type="button" variant="outline" disabled={restore.isPending} onClick={() => restore.mutate()}>{t("restore")}</Button>
      ) : confirming ? (
        <Button type="button" variant="destructive" disabled={archive.isPending} onClick={() => archive.mutate()}>{t("confirmArchive")}</Button>
      ) : (
        <Button type="button" variant="outline" onClick={() => setConfirming(true)}>{t("archive")}</Button>
      )}
    </section>
  );
}
