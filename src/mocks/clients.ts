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
    id: "cli_noah",
    organizationId: "org_harbor",
    displayName: "Noah Bennett",
    contact: { email: "noah.bennett@example.com", phone: "+12065550198" },
    consents: { marketing: false },
  },
] as const satisfies readonly Client[];
