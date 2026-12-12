"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchReconciliation, matchStatement, postCreditNote, postRefund, replayEvent } from "@/features/reconciliation/api";
import { useSessionStore } from "@/stores/session-store";

export function useReconciliation() {
  const branchId = useSessionStore((state) => state.branchId);
  return useQuery({ queryKey: ["reconciliation", branchId], queryFn: fetchReconciliation, enabled: Boolean(branchId) });
}

function useRefresh() {
  const client = useQueryClient();
  return () => {
    void client.invalidateQueries({ queryKey: ["reconciliation"] });
    void client.invalidateQueries({ queryKey: ["payments"] });
    void client.invalidateQueries({ queryKey: ["invoices"] });
  };
}

export function useRefund() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: (input: { invoiceId: string; amount: string }) => postRefund(input.invoiceId, input.amount), onSuccess: refresh });
}

export function useCreditNote() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: (input: { invoiceId: string; amount: string }) => postCreditNote(input.invoiceId, input.amount), onSuccess: refresh });
}

export function useMatchStatement() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: matchStatement, onSuccess: refresh });
}

export function useReplayEvent() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: replayEvent, onSuccess: refresh });
}
