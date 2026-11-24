import type { Client } from "@/schemas/entities";

export const clients = [
  {
    id: "cli_alex",
    organizationId: "org_northline",
    displayName: "Alex Rivera",
    contact: { email: "alex.rivera@example.com", phone: "+15125550114" },
    consents: { marketing: true },
  },
  {
    id: "cli_juniper",
    organizationId: "org_northline",
    displayName: "Juniper Cole",
    contact: { email: "juniper.cole@example.com", phone: "+15125550122" },
    consents: { marketing: false },
  },
  {
    id: "cli_miles",
    organizationId: "org_northline",
    displayName: "Miles Ortiz",
    contact: { email: "miles.ortiz@example.com", phone: "+15125550136" },
    consents: { marketing: true },
  },
  {
    id: "cli_sloane",
    organizationId: "org_northline",
    displayName: "Sloane Park",
    contact: { email: "sloane.park@example.com", phone: "+15125550148" },
    consents: { marketing: false },
  },
  {
    id: "cli_noah",
    organizationId: "org_harbor",
    displayName: "Noah Bennett",
    contact: { email: "noah.bennett@example.com", phone: "+12065550198" },
    consents: { marketing: false },
  },
  {
    id: "cli_harper",
    organizationId: "org_harbor",
    displayName: "Harper Quinn",
    contact: { email: "harper.quinn@example.com", phone: "+12065550204" },
    consents: { marketing: true },
  },
  {
    id: "cli_eden",
    organizationId: "org_harbor",
    displayName: "Eden Brooks",
    contact: { email: "eden.brooks@example.com", phone: "+12065550215" },
    consents: { marketing: false },
  },
  {
    id: "cli_kai",
    organizationId: "org_harbor",
    displayName: "Kai Nguyen",
    contact: { email: "kai.nguyen@example.com", phone: "+12065550227" },
    consents: { marketing: true },
  },
] as const satisfies readonly Client[];
