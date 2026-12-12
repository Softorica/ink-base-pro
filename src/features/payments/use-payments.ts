"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { applyProviderEvent, checkoutCard, fetchCollect, fetchPayment, fetchPayments, recordBank, recordCash, recordGift, rejectPayment, verifyPayment, type CollectInput } from "@/features/payments/api";
import type { PaymentView } from "@/schemas/payments";
import { useSessionStore } from "@/stores/session-store";

function useScope() {
  return useSessionStore((state) => state.branchId);
}

export function usePayments() {
  const branchId = useScope();
  return useQuery({ queryKey: ["payments", branchId], queryFn: fetchPayments, enabled: Boolean(branchId) });
}

export function usePayment(id: string) {
  const branchId = useScope();
  return useQuery({ queryKey: ["payment", id, branchId], queryFn: () => fetchPayment(id), enabled: Boolean(id && branchId) });
}

export function useCollect(invoiceId: string, bookingId: string) {
  const branchId = useScope();
  return useQuery({
    queryKey: ["payment-collect", invoiceId, bookingId, branchId],
    queryFn: () => fetchCollect(invoiceId, bookingId),
    enabled: Boolean(branchId),
    refetchOnWindowFocus: false,
  });
}

function useRefresh() {
  const client = useQueryClient();
  return () => {
    void client.invalidateQueries({ queryKey: ["payments"] });
    void client.invalidateQueries({ queryKey: ["payment"] });
    void client.invalidateQueries({ queryKey: ["invoices"] });
    void client.invalidateQueries({ queryKey: ["invoice"] });
    void client.invalidateQueries({ queryKey: ["payment-collect"] });
  };
}

function usePay(action: (input: CollectInput) => Promise<PaymentView>) {
  const refresh = useRefresh();
  return useMutation({ mutationFn: action, onSuccess: refresh });
}

export function useRecordCash() {
  return usePay(recordCash);
}

export function useRecordBank() {
  return usePay(recordBank);
}

export function useCheckoutCard() {
  return usePay(checkoutCard);
}

export function useRecordGift() {
  return usePay(recordGift);
}

export function useVerifyPayment(id: string) {
  const refresh = useRefresh();
  return useMutation({ mutationFn: () => verifyPayment(id), onSuccess: refresh });
}

export function useRejectPayment(id: string) {
  const refresh = useRefresh();
  return useMutation({ mutationFn: () => rejectPayment(id), onSuccess: refresh });
}

export function useProviderEvent(id: string) {
  const refresh = useRefresh();
  return useMutation({ mutationFn: () => applyProviderEvent(id), onSuccess: refresh });
}
