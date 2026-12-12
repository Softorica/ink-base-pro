"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import type { IssuedView } from "@/schemas/forms";

export type KioskVisit = {
  token: string;
  reference: string;
  clientName: string;
  serviceName: string;
  artistName: string;
  startsAt: string;
  projectName: string;
  consent: "" | "pending" | "signed" | "outdated";
  versionNumber: number;
  forms: IssuedView[];
};

export function useKioskVisit(token: string) {
  return useQuery({
    queryKey: ["kiosk", token],
    queryFn: () => apiRequest<KioskVisit>(`/kiosk/visit?token=${token}`).then((result) => result.data),
    enabled: Boolean(token),
    refetchOnWindowFocus: false,
  });
}

export function useKioskPost<T>(path: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => apiRequest<T>(path, { method: "POST", body }).then((result) => result.data),
    onSuccess: (data) => {
      if (data && typeof data === "object" && "token" in data && typeof data.token === "string") {
        client.setQueryData(["kiosk", data.token], data);
      }
    },
  });
}
