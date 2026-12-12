import type { Organization } from "@/schemas/entities";

export const organizations = [
  {
    id: "org_northline",
    ownerType: "individual",
    legalName: "Maya Chen",
    displayName: "Northline Ink",
    status: "active",
    connectStatus: "not_connected",
  },
  {
    id: "org_harbor",
    ownerType: "business",
    legalName: "Harbor and Co. Tattoo LLC",
    displayName: "Harbor & Co.",
    status: "active",
    connectStatus: "enabled",
  },
] as const satisfies readonly Organization[];
