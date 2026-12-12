import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { EXPENSE_CATEGORIES, expenseSchema } from "@/schemas/finance-ops";

const listSchema = z.object({
  expenses: z.array(expenseSchema),
  branches: z.array(z.object({ id: z.string(), name: z.string() })),
  categories: z.array(z.enum(EXPENSE_CATEGORIES)),
});

export type ExpenseList = z.infer<typeof listSchema>;
export type ExpenseInput = { vendor: string; amount: string; category: string; spentOn: string; branchId: string; receiptName: string };

export function fetchExpenses() {
  return apiRequest<ExpenseList>("/expenses").then((result) => listSchema.parse(result.data));
}

export function saveExpense(input: ExpenseInput, id = "") {
  return apiRequest(`/expenses${id ? `/${id}` : ""}`, { method: "POST", body: input }).then((result) => expenseSchema.parse(result.data));
}
