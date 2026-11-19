import type { Branch } from "@/schemas/entities";

export const branches = [
  {
    id: "br_northline",
    organizationId: "org_northline",
    name: "Northline Studio",
    timezone: "America/Chicago",
    address: {
      line1: "1204 East 6th Street",
      city: "Austin",
      region: "TX",
      postalCode: "78702",
      country: "US",
    },
  },
  {
    id: "br_capitol",
    organizationId: "org_harbor",
    name: "Capitol Hill",
    timezone: "America/Los_Angeles",
    address: {
      line1: "318 East Pine Street",
      city: "Seattle",
      region: "WA",
      postalCode: "98122",
      country: "US",
    },
  },
  {
    id: "br_ballard",
    organizationId: "org_harbor",
    name: "Ballard",
    timezone: "America/Los_Angeles",
    address: {
      line1: "5410 22nd Avenue Northwest",
      city: "Seattle",
      region: "WA",
      postalCode: "98107",
      country: "US",
    },
  },
] as const satisfies readonly Branch[];
