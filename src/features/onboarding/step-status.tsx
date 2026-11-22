"use client";

import { ApiError } from "@/lib/api/client";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";

export function StepStatus({
  pending,
  error,
  onRetry,
}: {
  pending: boolean;
  error: unknown;
  onRetry: () => void;
}) {
  if (error instanceof ApiError && error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (error instanceof ApiError && error.code === "MOCK_ERROR") {
    return <ErrorState onRetry={onRetry} />;
  }
  if (pending) {
    return <LoadingState />;
  }
  if (error instanceof ApiError && error.code !== "VALIDATION") {
    return <p role="alert" className="text-sm text-destructive">{error.message}</p>;
  }
  return null;
}

export function validationErrors(error: unknown) {
  if (!(error instanceof ApiError) || error.code !== "VALIDATION") {
    return null;
  }
  return Object.fromEntries(Object.entries(error.fields).map(([key, messages]) => [key, messages[0] ?? "required"]));
}
