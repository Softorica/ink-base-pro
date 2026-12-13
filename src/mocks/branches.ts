import { defaultHours } from "@/schemas/branch";
import type { Branch } from "@/schemas/entities";

export const branches = [
  {
    id: "br_platform",
    organizationId: "org_platform",
    name: "Platform",
    timezone: "America/Los_Angeles",
    address: {
      line1: "1 Market Street",
      city: "San Francisco",
      region: "CA",
      postalCode: "94105",
      country: "US",
    },
    hours: defaultHours(),
    appointmentPolicy: "Platform operations only.",
  },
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
    hours: defaultHours(),
    appointmentPolicy: "Deposits are due 48 hours before the session.",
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
    hours: defaultHours(),
    appointmentPolicy: "Booked appointments only. Consultations start on the hour.",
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
    hours: defaultHours(),
    appointmentPolicy: "Saturday morning consultations can be walk-in until noon.",
  },
] as const satisfies readonly Branch[];
