import { apiRequest } from "@/lib/api/client";
import { taxListSchema, taxProfileSchema, type TaxInput, type TaxList, type TaxProfile } from "@/schemas/tax";

export function fetchTaxes() {
  return apiRequest<TaxList>("/tax").then((result) => taxListSchema.parse(result.data));
}

export function fetchTax(id: string) {
  return apiRequest<TaxProfile & { rateLabel: string }>(`/tax/${id}`).then((result) => ({
    ...taxProfileSchema.parse(result.data),
    rateLabel: String((result.data as { rateLabel?: string }).rateLabel ?? ""),
  }));
}

export function saveTax(input: TaxInput, id = "") {
  const path = id ? `/tax/${id}` : "/tax";
  return apiRequest<TaxList | (TaxProfile & { rateLabel: string })>(path, { method: "POST", body: input }).then((result) => result.data);
}

export function archiveTax(id: string) {
  return apiRequest<TaxProfile>(`/tax/${id}/archive`, { method: "POST", body: {} }).then((result) => taxProfileSchema.parse(result.data));
}
