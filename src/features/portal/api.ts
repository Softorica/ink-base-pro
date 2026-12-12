"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";

export function usePortalQuery<T>(key: unknown[], path: string) {
  return useQuery({
    queryKey: ["portal", ...key],
    queryFn: () => apiRequest<T>(path).then((result) => result.data),
    refetchOnWindowFocus: false,
  });
}

export function usePortalMutation<T>(path: string, key: unknown[]) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body?: unknown) => apiRequest<T>(path, { method: "POST", body: body ?? {} }).then((result) => result.data),
    onSuccess: (data) => client.setQueryData(["portal", ...key], data),
  });
}
