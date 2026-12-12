import { issueCreditNote, matchStatement, readReconciliation, refundInvoice, replayEvent } from "@/mocks/reconciliation-logic";

export function handleReconciliation(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  const parts = url.pathname.split("/").filter(Boolean);
  const payload = (body ?? {}) as { invoiceId?: string; amount?: string; reason?: string; noteId?: string };
  if (method === "GET" && parts.length === 1) {
    return readReconciliation();
  }
  if (method === "POST" && parts[1] === "refunds") {
    return refundInvoice(payload);
  }
  if (method === "POST" && parts[1] === "credit-notes") {
    return issueCreditNote(payload);
  }
  if (method === "POST" && parts[1] === "statements" && parts[3] === "match") {
    return matchStatement(parts[2] ?? "");
  }
  if (method === "POST" && parts[1] === "events" && parts[3] === "replay") {
    return replayEvent(parts[2] ?? "");
  }
  return { error: { code: "NOT_FOUND", message: "No mock resource matches this path.", fields: {} } };
}
