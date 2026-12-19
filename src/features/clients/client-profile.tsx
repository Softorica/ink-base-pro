"use client";

import Link from "next/link";
import { Calendar, MessageSquare } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { InitialAvatar } from "@/components/shared/initial-avatar";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { ClientForm } from "@/features/clients/client-form";
import { ClientForms } from "@/features/forms/client-forms";
import { ClientProjects } from "@/features/projects/client-projects";
import { ClientCare } from "@/features/aftercare/client-care";
import { ClientInvoices } from "@/features/invoices/client-invoices";
import { useArchiveClient, useClient, useExportClient, useSaveClient } from "@/features/clients/use-clients";
import { ApiError } from "@/lib/api/client";
import type { ClientInput, ClientProfile } from "@/schemas/clients";

const TABS = ["overview", "timeline", "forms", "projects", "finance", "aftercare"] as const;
type Tab = (typeof TABS)[number];

export function ClientProfileScreen({ id }: { id: string }) {
  const query = useClient(id);
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <ClientRecord client={query.data} />;
}

function ClientRecord({ client }: { client: ClientProfile }) {
  const t = useTranslations("clients");
  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState("");
  const [confirming, setConfirming] = useState(false);
  const save = useSaveClient(client.id);
  const archive = useArchiveClient(client.id);
  const exporter = useExportClient(client.id);
  const serverErrors = save.error instanceof ApiError ? firstCode(save.error.fields) : {};

  function download() {
    exporter.mutate(undefined, {
      onSuccess: (record) => {
        const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${client.id}.json`;
        link.click();
        URL.revokeObjectURL(url);
      },
    });
  }

  return (
    <div className="space-y-4">
      <Link href="/clients" className="text-sm text-primary">{t("back")}</Link>
      <header className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <InitialAvatar name={client.displayName} size="lg" />
          <div>
            <h1 className="text-xl font-semibold">{client.displayName}</h1>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-muted px-2 py-1">{client.email}</span>
              <span className="rounded-full bg-muted px-2 py-1">{client.phone}</span>
              <span className="rounded-full bg-muted px-2 py-1">{client.offered ? t("offered") : t("notOffered")}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {confirming ? (
            <Button type="button" variant="destructive" disabled={archive.isPending} onClick={() => archive.mutate()}>{t("confirmArchive")}</Button>
          ) : (
            <Button type="button" variant="outline" disabled={client.archived} onClick={() => setConfirming(true)}>{t("archive")}</Button>
          )}
          {client.canExport ? <Button type="button" variant="outline" disabled={exporter.isPending} onClick={download}>{t("export")}</Button> : null}
        </div>
      </header>
      {notice ? <p className="text-sm">{notice}</p> : null}
      <div role="tablist" aria-label={t("title")} data-tabs="pill" className="flex w-fit flex-wrap gap-1 rounded-lg bg-muted p-1">
        {TABS.map((item) => (
          <button key={item} type="button" role="tab" aria-selected={tab === item} className="rounded-md px-3 py-1.5 text-sm" onClick={() => setTab(item)}>
            {t(item)}
            {item === "timeline" ? <span className="nums ml-1 text-xs" aria-hidden="true">{client.bookings.length + client.messages.length}</span> : null}
          </button>
        ))}
      </div>
      {tab === "overview" ? (
        <ClientForm
          key={`${client.id}-${client.notes}-${client.tags.join(",")}`}
          initial={toInput(client)}
          submitLabel={t("save")}
          pending={save.isPending}
          serverErrors={serverErrors}
          onSubmit={(input) => save.mutate(input, { onSuccess: () => setNotice(t("saved")) })}
        />
      ) : null}
      {tab === "timeline" ? <Timeline client={client} /> : null}
      {tab === "forms" ? <ClientForms clientId={client.id} /> : null}
      {tab === "projects" ? <ClientProjects clientId={client.id} /> : null}
      {tab === "finance" ? <ClientInvoices clientId={client.id} /> : null}
      {tab === "aftercare" ? <ClientCare clientId={client.id} /> : null}
    </div>
  );
}

function Timeline({ client }: { client: ClientProfile }) {
  const t = useTranslations("clients");
  if (client.bookings.length === 0) {
    return <EmptyState title={t("timeline")} description={t("noBookings")} />;
  }
  return (
    <ul className="space-y-2">
      {client.bookings.map((item) => (
        <li key={item.id}>
          <Link href={`/calendar/${item.id}`} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
            <Calendar aria-hidden="true" className="size-4 text-primary" />
            {item.serviceName} · {item.status}
          </Link>
        </li>
      ))}
      {client.messages.map((item) => (
        <li key={item.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
          <MessageSquare aria-hidden="true" className="size-4 text-primary" />
          {item.body}
        </li>
      ))}
    </ul>
  );
}

function toInput(client: ClientProfile): ClientInput {
  return {
    displayName: client.displayName,
    email: client.email,
    phone: client.phone,
    preferences: client.preferences,
    notes: client.notes,
    tags: client.tags.join(", "),
    photos: client.photos,
    photoConsent: client.photoConsent,
    outreach: client.outreach,
    outreachConsent: client.outreachConsent,
  };
}

function firstCode(fields: Record<string, string[]>) {
  const next: Record<string, string> = {};
  for (const [key, codes] of Object.entries(fields)) {
    const code = codes[0];
    if (code) {
      next[key] = code;
    }
  }
  return next;
}
