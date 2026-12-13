"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { AdminQuery, Field } from "@/features/admin/admin-state";
import { ApiError, apiRequest } from "@/lib/api/client";

const schema = z.array(z.object({
  id: z.string(),
  tenant: z.string(),
  requestStatus: z.string(),
  providerStatus: z.string(),
  message: z.string(),
  history: z.array(z.object({ at: z.string(), action: z.string(), reason: z.string() })),
}));

function QueueRow({ row }: { row: z.infer<typeof schema>[number] }) {
  const t = useTranslations("admin");
  const connect = useTranslations("connect");
  const client = useQueryClient();
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState(row.message);
  const run = useMutation({
    mutationFn: (path: "approve" | "remediation") => apiRequest(`/admin/connect/${row.id}/${path}`, { method: "POST", body: { reason, message } }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["admin", "connect"] }),
  });
  const error = run.error instanceof ApiError ? run.error.message : "";
  return (
    <article aria-label={row.tenant} className="space-y-2 rounded-md border border-border p-3">
      <h2 className="font-medium">{row.tenant}</h2>
      <p>{`${t("requestStatus")} ${row.requestStatus}`}</p>
      <p>{connect(row.providerStatus as "not_started")}</p>
      <Field label={t("reason")} value={reason} onChange={setReason} />
      <Field label={t("message")} value={message} onChange={setMessage} />
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate("approve")}>{t("approve")}</button>
        <button type="button" className="rounded-md border border-border px-3 py-1" onClick={() => run.mutate("remediation")}>{t("remediation")}</button>
      </div>
      {row.history.length > 0 ? (
        <ul aria-label={t("history")}>
          {row.history.map((item) => <li key={`${item.at}-${item.action}`}>{`${item.action} · ${item.reason}`}</li>)}
        </ul>
      ) : null}
    </article>
  );
}

export function ConnectQueue() {
  const t = useTranslations("admin");
  const query = useQuery({ queryKey: ["admin", "connect"], queryFn: () => apiRequest("/admin/connect").then((result) => schema.parse(result.data)) });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("connectQueue")}</h1>
      <AdminQuery query={query}>
        {(rows) => rows.length === 0 ? <p>{t("noRequests")}</p> : (
          <div className="grid gap-3">{rows.map((row) => <QueueRow key={row.id} row={row} />)}</div>
        )}
      </AdminQuery>
    </div>
  );
}
