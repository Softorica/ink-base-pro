"use client";

import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";

export type PlanRow = {
  id: string;
  name: string;
  guidance: string;
  followUps: number[];
  photoCheckIns: boolean;
  serviceId: string;
  style: string;
};

export type CareView = {
  id: string;
  planName: string;
  guidance: string;
  photosAllowed: boolean;
  followUps: { offset: number; dueOn: string; done: boolean }[];
  journal: { id: string; body: string }[];
  photos: { id: string; name: string; size: number }[];
};

export function useAftercarePlans() {
  return useQuery({
    queryKey: ["aftercare", "plans"],
    queryFn: () => apiRequest<{ plans: PlanRow[] }>("/aftercare/plans").then((result) => result.data),
  });
}

export function useClientCare(clientId: string) {
  return useQuery({
    queryKey: ["aftercare", clientId],
    queryFn: () => apiRequest<{ records: CareView[]; requests: { id: string; description: string }[] }>(`/aftercare?client=${clientId}`).then((result) => result.data),
    enabled: Boolean(clientId),
  });
}
