"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchExpenses, saveExpense, type ExpenseInput } from "@/features/expenses/api";
import { useSessionStore } from "@/stores/session-store";

export function useExpenses() {
  const branchId = useSessionStore((state) => state.branchId);
  return useQuery({ queryKey: ["expenses", branchId], queryFn: fetchExpenses, enabled: Boolean(branchId) });
}

export function useSaveExpense(id = "") {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ExpenseInput) => saveExpense(input, id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["expenses"] }),
  });
}
