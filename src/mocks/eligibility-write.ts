import { db } from "@/mocks/db";
import { WEEKDAYS, type BranchHours } from "@/schemas/branch";
import { eligibilityCellSchema } from "@/schemas/eligibility";

export function branchOffered(branchId: string) {
  const rows = db.eligibility.filter((item) => item.branchId === branchId);
  return rows.length === 0 || rows.some((item) => item.eligible);
}

export function artistOnLeave(userId: string, date: string) {
  return db.leaves.some((item) => item.userId === userId && item.status === "approved" && date >= item.from && date <= item.to);
}

function windowFor(hours: BranchHours) {
  const day = WEEKDAYS.find((item) => !hours[item].closed) ?? "mon";
  return { open: hours[day].open, close: hours[day].close };
}

export function writeBranchEligibility(organizationId: string, branchId: string, hours: BranchHours, staffIds: string[], serviceIds: string[]) {
  const services = db.services.filter((item) => item.organizationId === organizationId && item.visibility === "published");
  const staff = new Set(staffIds);
  const chosenServices = services.filter((item) => serviceIds.includes(item.id));
  const artists = db.memberships.filter(
    (item) => item.organizationId === organizationId && item.status === "active" && (item.role === "artist" || item.role === "owner"),
  );
  const chosenArtists = artists.filter((item) => staff.has(item.userId));
  const span = windowFor(hours);
  const warning = chosenServices.length === 0 || chosenArtists.length === 0;
  const pairs = warning
    ? services.flatMap((service) => artists.map((artist) => ({ serviceId: service.id, userId: artist.userId, eligible: false })))
    : chosenServices.flatMap((service) => chosenArtists.map((artist) => ({ serviceId: service.id, userId: artist.userId, eligible: true })));
  for (const pair of pairs) {
    db.eligibility.push(
      eligibilityCellSchema.parse({
        id: `elig_${pair.serviceId}_${branchId}_${pair.userId}`,
        organizationId,
        serviceId: pair.serviceId,
        branchId,
        userId: pair.userId,
        eligible: pair.eligible,
        open: span.open,
        close: span.close,
      }),
    );
  }
  return warning;
}
