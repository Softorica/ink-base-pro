import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { ExpenseForm } from "@/features/expenses/expense-form";

export default function EditExpensePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <EditExpense params={params} />
    </Suspense>
  );
}

async function EditExpense({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ExpenseForm id={id} />;
}
