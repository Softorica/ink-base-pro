import type { Quote } from "@/schemas/quotes";

function quote(
  id: string,
  organizationId: string,
  clientId: string,
  taxProfileId: string,
  status: Quote["status"],
  serviceId: string,
  rateMinor: number,
  discountMinor: number,
  validUntil: string,
  inquiryId = "",
): Quote {
  return {
    id,
    organizationId,
    clientId,
    inquiryId,
    taxProfileId,
    status,
    validUntil,
    lines: [{ id: `${id}_l1`, serviceId, quantity: 1, rateMinor, discountMinor }],
  };
}

export const quotes: Quote[] = [
  quote("qte_nl_draft", "org_northline", "cli_alex", "tax_nl_sales", "draft", "svc_flash", 15000, 0, "2026-12-31"),
  quote("qte_nl_sent", "org_northline", "cli_juniper", "tax_nl_sales", "sent", "svc_flash", 15000, 0, "2026-12-31"),
  quote("qte_nl_accepted", "org_northline", "cli_miles", "tax_nl_sales", "accepted", "svc_flash", 15000, 0, "2026-12-31"),
  quote("qte_nl_expired", "org_northline", "cli_alex", "tax_nl_sales", "expired", "svc_flash", 15000, 0, "2026-01-15"),
  quote("qte_nl_math", "org_northline", "cli_alex", "tax_nl_sales", "draft", "svc_flash", 15000, 2000, "2026-12-31"),
  quote("qte_nl_inquiry", "org_northline", "", "tax_nl_sales", "sent", "svc_flash", 150000, 0, "2026-12-31", "inq_nl_quoted"),
  quote("qte_hb_draft", "org_harbor", "cli_noah", "tax_hb_sales", "draft", "svc_custom", 40000, 0, "2026-12-31"),
  quote("qte_hb_sent", "org_harbor", "cli_harper", "tax_hb_sales", "sent", "svc_custom", 40000, 0, "2026-12-31"),
  quote("qte_hb_accepted", "org_harbor", "cli_eden", "tax_hb_sales", "accepted", "svc_custom", 40000, 0, "2026-12-31"),
  quote("qte_hb_expired", "org_harbor", "cli_kai", "tax_hb_sales", "expired", "svc_custom", 40000, 0, "2026-01-15"),
  quote("qte_hb_math", "org_harbor", "cli_noah", "tax_hb_sales", "draft", "svc_custom", 40000, 2000, "2026-12-31"),
  quote("qte_hb_inquiry", "org_harbor", "", "tax_hb_sales", "sent", "svc_custom", 180000, 0, "2026-12-31", "inq_hb_quoted"),
];
