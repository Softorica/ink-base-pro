import type { TaxProfile } from "@/schemas/tax";

function profile(
  id: string,
  organizationId: string,
  name: string,
  jurisdiction: string,
  rateBps: number,
  exemption: boolean,
): TaxProfile {
  return {
    id,
    organizationId,
    name,
    jurisdiction,
    rateBps,
    inclusive: false,
    effectiveFrom: "2024-01-01",
    effectiveTo: "",
    exemption,
    status: "published",
    version: 1,
  };
}

export const taxProfiles: TaxProfile[] = [
  profile("tax_nl_sales", "org_northline", "Texas sales tax", "TX", 800, false),
  profile("tax_nl_exempt", "org_northline", "Resale exemption", "TX", 0, true),
  profile("tax_hb_sales", "org_harbor", "Washington sales tax", "WA", 800, false),
  profile("tax_hb_exempt", "org_harbor", "Resale exemption", "WA", 0, true),
];
