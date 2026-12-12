"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchInvoice, fetchInvoicePrefill, fetchInvoices, issueInvoice, saveInvoice, sendInvoice, type InvoiceDraftInput } from "@/features/invoices/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

function useInvoiceScope() {
  return {
    branchId: useSessionStore((state) => state.branchId),
    scenario: useMockScenarioStore((state) => state.scenario),
  };
}

export function useInvoices(clientId = "") {
  const { branchId, scenario } = useInvoiceScope();
  return useQuery({
    queryKey: ["invoices", clientId, branchId, scenario],
    queryFn: () => fetchInvoices(clientId),
    enabled: Boolean(branchId),
  });
}

export function useInvoice(id: string) {
  const { branchId, scenario } = useInvoiceScope();
  return useQuery({
    queryKey: ["invoice", id, branchId, scenario],
    queryFn: () => fetchInvoice(id),
    enabled: Boolean(id && id !== "new" && branchId),
  });
}

export function useInvoicePrefill(source: { booking?: string; session?: string; quote?: string }, enabled: boolean) {
  const { branchId, scenario } = useInvoiceScope();
  return useQuery({
    queryKey: ["invoice-prefill", source.booking ?? "", source.session ?? "", source.quote ?? "", branchId, scenario],
    queryFn: () => fetchInvoicePrefill(source),
    enabled: Boolean(enabled && branchId),
  });
}

export function useSaveInvoice(id = "") {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: InvoiceDraftInput) => saveInvoice(input, id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useIssueInvoice() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => issueInvoice(id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useSendInvoice(id: string) {
  return useMutation({ mutationFn: () => sendInvoice(id) });
}
