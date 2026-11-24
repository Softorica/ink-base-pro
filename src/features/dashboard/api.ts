import { apiRequest } from "@/lib/api/client";
import type { DashboardView } from "@/schemas/dashboard";

export function fetchDashboard(branchId: string, date: string) {
  const query = new URLSearchParams({ branchId, date });
  return apiRequest<DashboardView>(`/dashboard?${query.toString()}`);
}
