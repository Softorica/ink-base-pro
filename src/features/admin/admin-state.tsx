"use client";

import type { UseQueryResult } from "@tanstack/react-query";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { ApiError } from "@/lib/api/client";

export function AdminQuery<T>({ query, children }: { query: UseQueryResult<T>; children: (data: T) => React.ReactNode }) {
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || query.data === undefined) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return children(query.data);
}

export function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm">
      {label}
      <input className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
