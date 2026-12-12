"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { InquiryQuote } from "@/features/inquiries/inquiry-quote";
import { InquiryThread } from "@/features/inquiries/inquiry-thread";
import { useInquiry, useInquiryAssign, useInquiryConvert, useInquiryStage } from "@/features/inquiries/use-inquiries";
import { formatMinor } from "@/lib/money";
import { ApiError } from "@/lib/api/client";
import { LEAD_STAGES, type InquiryDetail, type LeadStage } from "@/schemas/inquiries";

const control = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm";

export function InquiryDetailScreen({ id }: { id: string }) {
  const query = useInquiry(id);
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <InquiryRecord inquiry={query.data} />;
}

function InquiryRecord({ inquiry }: { inquiry: InquiryDetail }) {
  const t = useTranslations("inquiries");
  const stageSave = useInquiryStage(inquiry.id);
  const assign = useInquiryAssign(inquiry.id);
  const convert = useInquiryConvert(inquiry.id);
  const [stage, setStage] = useState<LeadStage>(inquiry.stage);
  const [reason, setReason] = useState(inquiry.lostReason);
  const [notice, setNotice] = useState("");
  const artist = inquiry.assignedArtistId || inquiry.artistId;
  const offer = inquiry.clientId
    ? `/calendar?prefill=1&client=${inquiry.clientId}&service=${inquiry.serviceId}&bookArtist=${artist}`
    : "";

  function onStage(next: string) {
    const value = next as LeadStage;
    setStage(value);
    if (value === "lost") {
      return;
    }
    stageSave.mutate({ stage: value, reason: "" }, { onSuccess: () => setNotice(t("stageSaved")) });
  }

  return (
    <div className="space-y-4">
      <Link href="/inquiries" className="text-sm text-primary">{t("back")}</Link>
      <header className="space-y-1">
        <h1 className="text-xl font-semibold">{inquiry.name}</h1>
        <p className="break-all text-sm text-muted-foreground">{inquiry.email} · {inquiry.phone} · {inquiry.source}</p>
        <p className="text-sm">{inquiry.style} · {inquiry.placement} · {formatMinor(inquiry.budgetMinor, "USD")}</p>
        {inquiry.description ? <p className="text-sm">{inquiry.description}</p> : null}
      </header>
      {notice ? <p className="text-sm">{notice}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="inquiry-stage">{t("stage")}</Label>
          <select id="inquiry-stage" className={control} value={stage} onChange={(event) => onStage(event.target.value)}>
            {LEAD_STAGES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="inquiry-assign">{t("assign")}</Label>
          <select id="inquiry-assign" className={control} value={inquiry.assignedArtistId} onChange={(event) => assign.mutate(event.target.value)}>
            <option value="">{t("unassigned")}</option>
            {inquiry.artists.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      </div>
      {stage === "lost" ? (
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            stageSave.mutate({ stage: "lost", reason }, { onSuccess: () => setNotice(t("stageSaved")) });
          }}
        >
          <Label htmlFor="inquiry-lost">{t("lostReason")}</Label>
          <input id="inquiry-lost" className={control} value={reason} onChange={(event) => setReason(event.target.value)} />
          {stageSave.error instanceof ApiError ? <p className="text-sm text-destructive">{stageSave.error.message}</p> : null}
          <Button type="submit">{t("markLost")}</Button>
        </form>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={convert.isPending} onClick={() => convert.mutate()}>{t("convert")}</Button>
        {inquiry.clientId ? <Link href={`/clients/${inquiry.clientId}`} className="inline-flex h-9 items-center text-sm text-primary">{t("openClient")}</Link> : null}
        {offer ? (
          <Link href={offer} className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm">{t("offer")}</Link>
        ) : (
          <p className="text-sm text-muted-foreground">{t("offerNeedsClient")}</p>
        )}
      </div>
      <InquiryThread inquiry={inquiry} />
      <InquiryQuote inquiry={inquiry} />
    </div>
  );
}
