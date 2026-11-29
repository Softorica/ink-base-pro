import { apiRequest } from "@/lib/api/client";
import type { AddonInput, CatalogSave } from "@/schemas/catalog";
import { serviceDetailSchema, serviceListSchema, type ServiceDetail, type ServiceList } from "@/schemas/catalog-view";
import { eligibilityViewSchema, type EligibilityView } from "@/schemas/eligibility";

export function fetchServices() {
  return apiRequest<ServiceList>("/services").then((result) => serviceListSchema.parse(result.data));
}

export function fetchService(id: string) {
  return apiRequest<ServiceDetail>(`/services/${id}`).then((result) => serviceDetailSchema.parse(result.data));
}

export function saveService(id: string | null, input: CatalogSave) {
  const path = id ? `/services/${id}` : "/services";
  return apiRequest<ServiceDetail>(path, { method: "POST", body: input }).then((result) => serviceDetailSchema.parse(result.data));
}

export function archiveService(id: string) {
  return apiRequest<ServiceDetail>(`/services/${id}/archive`, { method: "POST", body: {} }).then((result) =>
    serviceDetailSchema.parse(result.data),
  );
}

export function restoreService(id: string) {
  return apiRequest<ServiceDetail>(`/services/${id}/restore`, { method: "POST", body: {} }).then((result) =>
    serviceDetailSchema.parse(result.data),
  );
}

export function duplicateService(id: string) {
  return apiRequest<ServiceDetail>(`/services/${id}/duplicate`, { method: "POST", body: {} }).then((result) =>
    serviceDetailSchema.parse(result.data),
  );
}

export function savePriceRule(id: string, input: { kind: "fixed" | "hourly" | "session"; amount: string }) {
  return apiRequest<ServiceDetail>(`/services/${id}/price-rules`, { method: "POST", body: input }).then((result) =>
    serviceDetailSchema.parse(result.data),
  );
}

export function saveAddon(id: string, input: AddonInput) {
  return apiRequest<ServiceDetail>(`/services/${id}/addons`, { method: "POST", body: input }).then((result) =>
    serviceDetailSchema.parse(result.data),
  );
}

export function removeAddon(id: string, addonId: string) {
  return apiRequest<ServiceDetail>(`/services/${id}/addons/remove`, { method: "POST", body: { id: addonId } }).then((result) =>
    serviceDetailSchema.parse(result.data),
  );
}

export function fetchEligibility(id: string) {
  return apiRequest<EligibilityView>(`/services/${id}/eligibility`).then((result) => eligibilityViewSchema.parse(result.data));
}

export function saveEligibility(id: string, cells: EligibilityView["cells"]) {
  return apiRequest<EligibilityView>(`/services/${id}/eligibility`, { method: "POST", body: { cells } }).then((result) =>
    eligibilityViewSchema.parse(result.data),
  );
}
