"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { ServiceAddons } from "@/features/services/service-addons";
import { ServiceArchive } from "@/features/services/service-archive";
import { EligibilityMatrix } from "@/features/services/eligibility-matrix";
import { ServiceFields } from "@/features/services/service-fields";
import { ServiceHistory } from "@/features/services/service-history";
import { ServicePrices } from "@/features/services/service-prices";
import { ServicePreview } from "@/features/services/service-preview";
import { useSaveService, useService } from "@/features/services/use-services";
import { ApiError } from "@/lib/api/client";
import { emptyCatalog, parseCatalog, type CatalogDraft } from "@/schemas/catalog";
import type { ServiceDetail } from "@/schemas/catalog-view";

export function ServiceEditor({ id }: { id?: string }) {
  const query = useService(id);
  if (!id) {
    return <EditorForm serviceId={null} initial={emptyCatalog} detail={null} />;
  }
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <EditorForm serviceId={id} initial={query.data.draft} detail={query.data} />;
}

function EditorForm({
  serviceId,
  initial,
  detail,
}: {
  serviceId: string | null;
  initial: CatalogDraft;
  detail: ServiceDetail | null;
}) {
  const t = useTranslations("catalog");
  const router = useRouter();
  const save = useSaveService(serviceId);
  const [value, setValue] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function submit(visibility: CatalogDraft["visibility"]) {
    const next = { ...value, visibility };
    setValue(next);
    const parsed = parseCatalog(next);
    if (!parsed.ok) {
      setErrors(parsed.issues);
      return;
    }
    setErrors({});
    save.mutate(parsed.data, {
      onSuccess: (saved) => {
        if (!serviceId) {
          router.push(`/services/${saved.id}`);
        }
      },
    });
  }

  const status = detail?.visibility ?? value.visibility;

  return (
    <div className="space-y-4">
      <div>
        <Link href="/services" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          {t("back")}
        </Link>
        <h1 className="text-xl font-semibold">{serviceId ? initial.name : t("newTitle")}</h1>
        {serviceId ? <p className="text-sm text-muted-foreground">{t(`status.${status}`)}</p> : null}
      </div>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          submit("published");
        }}
      >
        <ServiceFields value={value} errors={errors} templates={[]} onChange={setValue} catalog />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={save.isPending}>{t("publish")}</Button>
          <Button type="button" variant="outline" disabled={save.isPending} onClick={() => submit("draft")}>
            {t("saveDraft")}
          </Button>
        </div>
      </form>
      {serviceId ? <ServicePreview serviceId={serviceId} value={value} publicPath={detail?.publicPath ?? ""} /> : null}
      {serviceId ? <EligibilityMatrix serviceId={serviceId} /> : null}
      {serviceId && detail ? <ServiceAddons serviceId={serviceId} addons={detail.addons} /> : null}
      {serviceId && detail ? (
        <ServiceArchive serviceId={serviceId} futureBookings={detail.futureBookings} archived={detail.visibility === "archived"} />
      ) : null}
      {serviceId && detail ? <ServicePrices serviceId={serviceId} detail={detail} /> : null}
      {serviceId && detail ? <ServiceHistory items={detail.history} timeZone={detail.timeZone} /> : null}
    </div>
  );
}
