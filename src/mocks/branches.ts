import { defaultHours, type BranchHours } from "@/schemas/branch";
import type { Branch } from "@/schemas/entities";

function weekdayHours(open: string, close: string): BranchHours {
  const hours = defaultHours();
  (["mon", "tue", "wed", "thu", "fri", "sat"] as const).forEach((day) => {
    hours[day] = { closed: false, open, close };
  });
  return hours;
}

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
    status: "active",
    closures: [],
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
    status: "active",
    closures: [],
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
    status: "active",
    closures: [{ id: "cls_capitol_christmas", from: "2026-12-24", to: "2026-12-25", reason: "Christmas" }],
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
    hours: weekdayHours("11:00", "19:00"),
    appointmentPolicy: "Saturday morning consultations can be walk-in until noon.",
    status: "active",
    closures: [],
  },
] as const satisfies readonly Branch[];
