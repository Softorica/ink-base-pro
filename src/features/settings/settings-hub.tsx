"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import { Bell, Building2, CreditCard, Globe, Plug, ScrollText, Store, Users, Wallet } from "lucide-react";

import { FormSection } from "@/components/shared/form-section";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ApiError, apiRequest } from "@/lib/api/client";
import { can, type Permission } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

const AREAS: {
  id: string;
  title: "identity" | "branches" | "staff" | "notifications" | "domain" | "policies" | "paymentTax" | "integrations" | "plan";
  summary: "identitySummary" | "branchesSummary" | "staffSummary" | "notificationsSummary" | "domainSummary" | "policiesSummary" | "paymentTaxSummary" | "integrationsSummary" | "planSummary";
  who: "ownerOnly" | "ownerManager" | "financeOwner";
  scope: "scopeOrganization" | "scopeBranch";
  permission: Permission;
  href: string;
  link?: "open" | "tax";
  extra?: { permission: Permission; href: string; label: "payments" };
  also?: { href: string; label: "receipts" };
}[] = [
  { id: "SET-01", title: "identity", summary: "identitySummary", who: "ownerOnly", scope: "scopeOrganization", permission: "studio.identity", href: "/settings/identity" },
  { id: "SET-02", title: "branches", summary: "branchesSummary", who: "ownerManager", scope: "scopeBranch", permission: "studio.branches.manage", href: "/settings/branches" },
  { id: "SET-03", title: "staff", summary: "staffSummary", who: "ownerOnly", scope: "scopeOrganization", permission: "studio.identity", href: "/settings/team" },
  { id: "SET-04", title: "notifications", summary: "notificationsSummary", who: "ownerManager", scope: "scopeOrganization", permission: "studio.notifications", href: "/settings/notifications" },
  { id: "SET-05", title: "domain", summary: "domainSummary", who: "ownerOnly", scope: "scopeOrganization", permission: "studio.identity", href: "/settings/domain" },
  { id: "SET-06", title: "policies", summary: "policiesSummary", who: "ownerOnly", scope: "scopeOrganization", permission: "studio.identity", href: "/settings/policies" },
  { id: "SET-07", title: "paymentTax", summary: "paymentTaxSummary", who: "financeOwner", scope: "scopeOrganization", permission: "studio.taxes.configure", href: "/tax", link: "tax", extra: { permission: "studio.stripe.connect", href: "/payment-settings", label: "payments" }, also: { href: "/settings/payments", label: "receipts" } },
  { id: "SET-08", title: "integrations", summary: "integrationsSummary", who: "ownerOnly", scope: "scopeOrganization", permission: "studio.identity", href: "/settings/integrations" },
  { id: "SET-09", title: "plan", summary: "planSummary", who: "ownerOnly", scope: "scopeOrganization", permission: "studio.subscription", href: "/settings/plan" },
];

const ICONS = {
  "SET-01": Building2,
  "SET-02": Store,
  "SET-03": Users,
  "SET-04": Bell,
  "SET-05": Globe,
  "SET-06": ScrollText,
  "SET-07": Wallet,
  "SET-08": Plug,
  "SET-09": CreditCard,
} as const;

export function SettingsHub() {
  const t = useTranslations("settings");
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const [locale, setLocale] = useState("en");
  const save = useMutation({ mutationFn: () => apiRequest("/settings/locale", { method: "POST", body: { locale } }) });
  const cards = AREAS.filter((area) => can(role, area.permission, organizationId) || (area.extra ? can(role, area.extra.permission, organizationId) : false));
  return (
    <div className="space-y-4">
      <PageHeader title={t("title")} description={t("hubSummary")} />
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((area) => {
          const Icon = ICONS[area.id as keyof typeof ICONS];
          return (
          <li key={area.id}>
            <article className="flex h-full flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-medium">{t(area.title)}</h2>
                <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground"><Icon className="size-4" /></span>
              </div>
              <p className="text-sm text-muted-foreground">{t(area.summary)}</p>
              <p className="text-sm">{`${t("editedBy")} ${t(area.who)}`}</p>
              <p className="inline-flex w-fit rounded-full bg-muted px-2 py-0.5 text-xs">{`${t("scope")} ${t(area.scope)}`}</p>
              <div className="flex flex-wrap gap-2">
                {area.href && can(role, area.permission, organizationId) ? <Link className="text-sm underline" href={area.href}>{t(area.link ?? "open")}</Link> : null}
                {area.extra && can(role, area.extra.permission, organizationId) ? <Link className="text-sm underline" href={area.extra.href}>{t(area.extra.label)}</Link> : null}
                {area.also && can(role, area.permission, organizationId) ? <Link className="text-sm underline" href={area.also.href}>{t(area.also.label)}</Link> : null}
                {!area.href ? <p className="text-sm">{t("later")}</p> : null}
              </div>
            </article>
          </li>
          );
        })}
      </ul>
      <FormSection title={t("language")} description={t("languageHelp")}>
      <form className="max-w-sm space-y-2" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
        <label className="block text-sm" htmlFor="settings-language">{t("language")}</label>
        <select id="settings-language" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={locale} onChange={(event) => setLocale(event.target.value)}>
          <option value="en">{t("english")}</option>
        </select>
        <Button type="submit">{t("save")}</Button>
        {save.isSuccess ? <p>{t("saved")}</p> : null}
        {save.error instanceof ApiError ? <p role="alert">{save.error.message}</p> : null}
      </form>
      </FormSection>
    </div>
  );
}
