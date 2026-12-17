"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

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
  if (!allowed) return <PermissionDenied />;
  return (
    <AdminQuery query={query}>
      {(view) => (
        <div className="space-y-4 rounded-md border border-border bg-card p-5 shadow-sm">
          <h1 className="text-xl font-semibold">Reports</h1>
          <div role="tablist" aria-label="Reports" className="flex flex-wrap gap-2">
            <button type="button" role="tab" aria-selected={tab === "business"} onClick={() => setTab("business")}>Business reporting</button>
            <button type="button" role="tab" aria-selected={tab === "artists"} onClick={() => setTab("artists")}>Artist performance</button>
            {view.owner ? <button type="button" role="tab" aria-selected={tab === "funnel"} onClick={() => setTab("funnel")}>Client funnel</button> : null}
          </div>
          <Filters from={from} to={to} branchId={branchId} serviceId={serviceId} staffId={staffId} status={status} view={view} setFrom={setFrom} setTo={setTo} setBranchId={setBranchId} setServiceId={setServiceId} setStaffId={setStaffId} setStatus={setStatus} />
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setCompare(true)}>Compare</Button>
            {view.exportEnabled ? <Button type="button" onClick={() => download(view)}>Export</Button> : null}
          </div>
          {view.hidden ? <p>{view.hidden}</p> : null}
          {tab === "business" && view.financial ? <Business view={view} compare={compare} /> : null}
          {tab === "artists" ? <Artists view={view} /> : null}
          {tab === "funnel" && view.owner ? <p>{`${view.booked} of ${view.inquiries} inquiries booked`}</p> : null}
        </div>
      )}
    </AdminQuery>
  );
}

function Business({ view, compare }: { view: View; compare: boolean }) {
  const rows = [{ label: "Period", verified: Number(view.verified.replace(/[^\d.]/g, "")) }];
  return (
    <section className="space-y-2">
      <p>{`Verified revenue ${view.verified}`}</p>
      <p>{`Pending bank ${view.pending}`}</p>
      <p>{`Refunds ${view.refunds}`}</p>
      <p>{`Tax collected ${view.tax}`}</p>
      <p>{`No-shows ${view.noShows}`}</p>
      <ul>{Object.entries(view.counts).map(([key, value]) => <li key={key}>{`${key} ${value}`}</li>)}</ul>
      {compare ? <p>{`Previous verified ${view.previousVerified}`}</p> : null}
      <ChartFrame label="Verified revenue" data={rows} xKey="label" series={[{ key: "verified", label: "Verified" }]} kind="bar" scale="currency" />
    </section>
  );
}

function Artists({ view }: { view: View }) {
  return (
    <ul>
      {view.artists.map((item) => <li key={item.name}>{`${item.name} · ${item.minutes} min${item.commissionMinor >= 0 ? ` · ${formatMinor(item.commissionMinor, "USD")}` : ""}`}</li>)}
    </ul>
  );
}

function Filters(props: {
  from: string; to: string; branchId: string; serviceId: string; staffId: string; status: string; view: View;
  setFrom: (value: string) => void; setTo: (value: string) => void; setBranchId: (value: string) => void; setServiceId: (value: string) => void; setStaffId: (value: string) => void; setStatus: (value: string) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <FormField id="report-from" label="From"><Input id="report-from" type="date" value={props.from} onChange={(event) => props.setFrom(event.target.value)} /></FormField>
      <FormField id="report-to" label="To"><Input id="report-to" type="date" value={props.to} onChange={(event) => props.setTo(event.target.value)} /></FormField>
      <FormField id="report-branch" label="Branch"><select id="report-branch" className="h-9 w-full rounded-md border px-2 text-sm" value={props.branchId} onChange={(event) => props.setBranchId(event.target.value)}><option value="">All branches</option>{props.view.branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
      <FormField id="report-service" label="Service"><select id="report-service" className="h-9 w-full rounded-md border px-2 text-sm" value={props.serviceId} onChange={(event) => props.setServiceId(event.target.value)}><option value="">All services</option>{props.view.services.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
      <FormField id="report-staff" label="Staff"><select id="report-staff" className="h-9 w-full rounded-md border px-2 text-sm" value={props.staffId} onChange={(event) => props.setStaffId(event.target.value)}><option value="">All staff</option>{props.view.staff.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
      <FormField id="report-status" label="Status"><select id="report-status" className="h-9 w-full rounded-md border px-2 text-sm" value={props.status} onChange={(event) => props.setStatus(event.target.value)}><option value="">All statuses</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="pending">Pending</option></select></FormField>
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
