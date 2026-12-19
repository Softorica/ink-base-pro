"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { RecordTable, StatStrip } from "@/components/shared/record-table";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { attachHygiene, createOrder, fetchStock, receiveOrder } from "@/features/inventory/api";
import { ApiError } from "@/lib/api/client";
import { useSessionStore } from "@/stores/session-store";

export function StockList() {
  const t = useTranslations("inventory");
  const branchId = useSessionStore((state) => state.branchId);
  const query = useQuery({ queryKey: ["inventory", branchId], queryFn: fetchStock, enabled: Boolean(branchId) });
  if (query.isPending) return <LoadingState />;
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") return <PermissionDenied />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;
  const data = query.data;
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} />
      {data.items.filter((item) => item.alert).map((item) => <p key={item.id} role="alert">{`${t("reorder")} ${item.name}`}</p>)}
      {data.items.length === 0 ? <p>{t("empty")}</p> : null}
      <StatStrip items={[{ label: t("title"), value: String(data.items.length) }, { label: t("reorder"), value: String(data.items.filter((item) => item.alert).length) }, { label: t("suppliers"), value: String(data.suppliers.length) }]} />
      <RecordTable headers={[t("sku"), t("title"), t("units")]} template="md:grid-cols-[8rem_minmax(0,1fr)_auto]">
        {data.items.map((item) => (
          <li key={item.id}>
            <Link href={`/inventory/${item.id}`} className="grid items-center gap-3 px-4 py-3 text-sm md:grid-cols-[8rem_minmax(0,1fr)_auto]">
              <span className="font-medium">{item.sku}</span>
              <span>{item.name}</span>
              <span className="nums text-right font-semibold">{item.units}</span>
            </Link>
          </li>
        ))}
      </RecordTable>
      <Supply data={data} />
    </div>
  );
}

function Supply({ data }: { data: Awaited<ReturnType<typeof fetchStock>> }) {
  const t = useTranslations("inventory");
  const client = useQueryClient();
  const refresh = () => void client.invalidateQueries({ queryKey: ["inventory"] });
  const order = useMutation({ mutationFn: createOrder, onSuccess: refresh });
  const goods = useMutation({ mutationFn: receiveOrder, onSuccess: refresh });
  const hygiene = useMutation({ mutationFn: attachHygiene, onSuccess: refresh });
  const [supplierId, setSupplierId] = useState(data.suppliers[0]?.id ?? "");
  const [itemId, setItemId] = useState(data.items[0]?.id ?? "");
  const [units, setUnits] = useState("1");
  const [sessionId, setSessionId] = useState("");
  const [checklist, setChecklist] = useState("");
  const message = [order.error, goods.error, hygiene.error].find((item) => item instanceof ApiError)?.message ?? "";
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section aria-label={t("suppliers")} className="space-y-2 rounded-lg border border-border bg-card p-4 text-sm shadow-sm">
        <h2 className="font-semibold">{t("suppliers")}</h2>
        <ul>{data.suppliers.map((item) => <li key={item.id}>{item.name}</li>)}</ul>
      </section>
      <form className="space-y-2 rounded-lg border border-border bg-card p-4 shadow-sm" aria-label={t("orders")} onSubmit={(event) => event.preventDefault()}>
        <h2 className="font-semibold">{t("orders")}</h2>
        {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        <Label htmlFor="po-supplier">{t("supplier")}</Label>
        <select id="po-supplier" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={supplierId} onChange={(event) => setSupplierId(event.target.value)}>
          <option value="">{t("supplier")}</option>
          {data.suppliers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <Label htmlFor="po-item">{t("item")}</Label>
        <select id="po-item" className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" value={itemId} onChange={(event) => setItemId(event.target.value)}>
          {data.items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <Label htmlFor="po-units">{t("units")}</Label>
        <Input id="po-units" value={units} onChange={(event) => setUnits(event.target.value)} />
        <Button type="button" onClick={() => order.mutate({ supplierId, itemId, units })}>{t("createOrder")}</Button>
        <ul className="text-sm">{data.orders.map((item) => <li key={item.id}>{item.status} <Button type="button" variant="outline" disabled={item.status !== "open" || goods.isPending} onClick={() => goods.mutate(item.id)}>{t("receiveGoods")}</Button></li>)}</ul>
      </form>
      <form className="space-y-2 rounded-lg border border-border bg-card p-4 shadow-sm" aria-label={t("hygiene")} onSubmit={(event) => event.preventDefault()}>
        <h2 className="font-semibold">{t("hygiene")}</h2>
        <Label htmlFor="hygiene-session">{t("session")}</Label>
        <Input id="hygiene-session" value={sessionId} onChange={(event) => setSessionId(event.target.value)} />
        <Label htmlFor="hygiene-check">{t("checklist")}</Label>
        <Input id="hygiene-check" value={checklist} onChange={(event) => setChecklist(event.target.value)} />
        <Button type="button" onClick={() => hygiene.mutate({ sessionId, checklist })}>{t("attach")}</Button>
        <ul className="text-sm">{data.hygiene.map((item) => <li key={item.id}>{`${item.sessionId}: ${item.checklist}`}</li>)}</ul>
      </form>
    </div>
  );
}
