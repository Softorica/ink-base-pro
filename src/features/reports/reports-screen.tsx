"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { ChartFrame } from "@/components/shared/charts/chart-frame";
import { FormField } from "@/components/shared/form-field";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminQuery } from "@/features/admin/admin-state";
import { apiRequest } from "@/lib/api/client";
import { formatMinor } from "@/lib/money";
import { can } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

type View = {
  financial: boolean;
  exportEnabled: boolean;
  owner: boolean;
  verified: string;
  pending: string;
  refunds: string;
  tax: string;
  previousVerified: string;
  counts: Record<string, number>;
  noShows: number;
  artists: { name: string; minutes: number; commissionMinor: number }[];
  inquiries: number;
  booked: number;
  hidden: string;
  branches: { id: string; name: string }[];
  services: { id: string; name: string }[];
  staff: { id: string; name: string }[];
};

export function ReportsScreen() {
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const allowed = can(role, "studio.reports", organizationId) || role === "artist" || role === "receptionist" || role === "manager";
  const [from, setFrom] = useState("2026-11-01");
  const [to, setTo] = useState("2026-12-31");
  const [branchId, setBranchId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [status, setStatus] = useState("");
  const [compare, setCompare] = useState(false);
  const [tab, setTab] = useState(role === "manager" || role === "artist" ? "artists" : "business");
  const query = useQuery({
    queryKey: ["reports", from, to, branchId, serviceId, staffId, status],
    queryFn: () => apiRequest<View>(`/reports?from=${from}&to=${to}&branchId=${branchId}&serviceId=${serviceId}&staffId=${staffId}&status=${status}`).then((result) => result.data),
  });
  const t = useTranslations("reports");
  if (!allowed) return <PermissionDenied />;
  return (
    <AdminQuery query={query}>
      {(view) => (
        <div className="space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <div role="tablist" data-tabs="pill" aria-label={t("tabs")} className="flex flex-wrap gap-2">
            <button type="button" role="tab" className="rounded-full border border-border px-3 py-1 text-sm aria-selected:bg-primary aria-selected:text-primary-foreground" aria-selected={tab === "business"} onClick={() => setTab("business")}>{t("business")}</button>
            <button type="button" role="tab" className="rounded-full border border-border px-3 py-1 text-sm aria-selected:bg-primary aria-selected:text-primary-foreground" aria-selected={tab === "artists"} onClick={() => setTab("artists")}>{t("artists")}</button>
            {view.owner ? <button type="button" role="tab" className="rounded-full border border-border px-3 py-1 text-sm aria-selected:bg-primary aria-selected:text-primary-foreground" aria-selected={tab === "funnel"} onClick={() => setTab("funnel")}>{t("funnel")}</button> : null}
          </div>
          <div className="rounded-lg border border-border bg-background p-3">
          <Filters from={from} to={to} branchId={branchId} serviceId={serviceId} staffId={staffId} status={status} view={view} setFrom={setFrom} setTo={setTo} setBranchId={setBranchId} setServiceId={setServiceId} setStaffId={setStaffId} setStatus={setStatus} />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setCompare(true)}>{t("compare")}</Button>
            {view.exportEnabled ? <Button type="button" onClick={() => download(view)}>{t("export")}</Button> : null}
          </div>
          {view.hidden ? <p>{view.hidden}</p> : null}
          {tab === "business" && view.financial ? <Business view={view} compare={compare} /> : null}
          {tab === "artists" ? <Artists view={view} /> : null}
          {tab === "funnel" && view.owner ? <p>{t("funnelLine", { booked: view.booked, inquiries: view.inquiries })}</p> : null}
        </div>
      )}
    </AdminQuery>
  );
}

function Business({ view, compare }: { view: View; compare: boolean }) {
  const t = useTranslations("reports");
  const rows = [{ label: t("period"), verified: Number(view.verified.replace(/[^\d.]/g, "")) }];
  return (
    <section className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[t("verified", { amount: view.verified }), t("pendingBank", { amount: view.pending }), t("refunds", { amount: view.refunds }), t("tax", { amount: view.tax }), t("noShows", { count: view.noShows })].map((line) => (
          <p key={line} className="rounded-lg border border-border bg-card p-4 text-sm shadow-sm">{line}</p>
        ))}
      </div>
      <ul className="flex flex-wrap gap-2">{Object.entries(view.counts).map(([key, value]) => <li key={key} className="rounded-full bg-muted px-2 py-0.5 text-xs">{`${key} ${value}`}</li>)}</ul>
      {compare ? <p className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs">{t("previous", { amount: view.previousVerified })}</p> : null}
      <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <ChartFrame label={t("chart")} data={rows} xKey="label" series={[{ key: "verified", label: t("verifiedSeries") }]} kind="bar" scale="currency" />
      </div>
    </section>
  );
}

function Artists({ view }: { view: View }) {
  return (
    <ul className="grid gap-2">
      {view.artists.map((item) => <li key={item.name} className="rounded-lg border border-border bg-card px-3 py-2 text-sm">{`${item.name} · ${item.minutes} min${item.commissionMinor >= 0 ? ` · ${formatMinor(item.commissionMinor, "USD")}` : ""}`}</li>)}
    </ul>
  );
}

function Filters(props: {
  from: string; to: string; branchId: string; serviceId: string; staffId: string; status: string; view: View;
  setFrom: (value: string) => void; setTo: (value: string) => void; setBranchId: (value: string) => void; setServiceId: (value: string) => void; setStaffId: (value: string) => void; setStatus: (value: string) => void;
}) {
  const t = useTranslations("reports");
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <FormField id="report-from" label={t("from")}><Input id="report-from" type="date" value={props.from} onChange={(event) => props.setFrom(event.target.value)} /></FormField>
      <FormField id="report-to" label={t("to")}><Input id="report-to" type="date" value={props.to} onChange={(event) => props.setTo(event.target.value)} /></FormField>
      <FormField id="report-branch" label={t("branch")}><select id="report-branch" className="h-9 w-full rounded-md border px-2 text-sm" value={props.branchId} onChange={(event) => props.setBranchId(event.target.value)}><option value="">{t("allBranches")}</option>{props.view.branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
      <FormField id="report-service" label={t("service")}><select id="report-service" className="h-9 w-full rounded-md border px-2 text-sm" value={props.serviceId} onChange={(event) => props.setServiceId(event.target.value)}><option value="">{t("allServices")}</option>{props.view.services.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
      <FormField id="report-staff" label={t("staff")}><select id="report-staff" className="h-9 w-full rounded-md border px-2 text-sm" value={props.staffId} onChange={(event) => props.setStaffId(event.target.value)}><option value="">{t("allStaff")}</option>{props.view.staff.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
      <FormField id="report-status" label={t("status")}><select id="report-status" className="h-9 w-full rounded-md border px-2 text-sm" value={props.status} onChange={(event) => props.setStatus(event.target.value)}><option value="">{t("allStatuses")}</option><option value="confirmed">{t("confirmed")}</option><option value="cancelled">{t("cancelled")}</option><option value="pending">{t("pending")}</option></select></FormField>
    </div>
  );
}

function download(view: View) {
  const lines = ["metric,amount", `verified,${view.verified}`, `pending,${view.pending}`, `refunds,${view.refunds}`, `tax,${view.tax}`];
  const file = new Blob([lines.join("\n")], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "reports.csv";
  link.click();
}
