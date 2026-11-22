"use client";

import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";
import type { Branch, Organization } from "@/types";

export function useWorkspace() {
  const organizationId = useSessionStore((state) => state.organizationId);
  const branchId = useSessionStore((state) => state.branchId);
  const role = useSessionStore((state) => state.role);
  const scenario = useMockScenarioStore((state) => state.scenario);

  const organization = useQuery({
    queryKey: ["organization", organizationId, scenario],
    queryFn: () => apiRequest<Organization>(`/organizations/${organizationId}`),
    enabled: Boolean(organizationId),
  });
  const branch = useQuery({
    queryKey: ["branch", branchId, scenario],
    queryFn: () => apiRequest<Branch>(`/branches/${branchId}`),
    enabled: Boolean(branchId),
  });

  return { role, organization, branch };
}
