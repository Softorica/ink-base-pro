import type { BookingStatus } from "@/lib/constants/booking";
import type { RoleId } from "@/lib/constants/roles";
import { instantDate, nextOpenDay, weekdayOf } from "@/lib/studio-dates";
import { buildBranchSeries, buildTrend, dayMetrics } from "@/mocks/dashboard-series";
import { db } from "@/mocks/db";
import type { ApiErrorBody } from "@/schemas/common";
import { dashboardSchema, type DashboardView } from "@/schemas/dashboard";
import { useSessionStore } from "@/stores/session-store";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function denied(): { error: ApiErrorBody } {
  return { error: { code: "FORBIDDEN", message: "You do not have access.", fields: {} } };
}

function clock(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}

function personName(userId: string) {
  const email = db.users.find((user) => user.id === userId)?.email ?? userId;
  const local = email.split("@")[0] ?? email;
  return local.charAt(0).toUpperCase() + local.slice(1);
}

export function handleDashboard(path: string): { data: DashboardView } | { error: ApiErrorBody } {
  const url = new URL(path, "http://mock.local");
  const date = url.searchParams.get("date") ?? "";
  const branchId = url.searchParams.get("branchId") ?? "";
  if (!DATE.test(date)) {
    return { error: { code: "VALIDATION", message: "Check the date.", fields: { date: ["required"] } } };
  }
  const session = useSessionStore.getState();
  if (!session.authenticated) {
    return denied();
  }
  const membership = db.memberships.find(
    (item) => item.userId === session.userId && item.organizationId === session.organizationId && item.role === session.role,
  );
  const organization = db.organizations.find((item) => item.id === session.organizationId);
  if (!membership || !organization) {
    return denied();
  }
  const branches = db.branches.filter((item) => {
    if (item.organizationId !== organization.id || item.status === "disabled") {
      return false;
    }
    return membership.branchScope ? item.id === membership.branchScope : true;
  });
  const branch = branches.find((item) => item.id === branchId);
  if (!branch) {
    return denied();
  }
  return { data: dashboardSchema.parse(buildView(date, branch, branches, organization.ownerType, session.role, session.userId)) };
}

function buildView(
  date: string,
  branch: (typeof db.branches)[number],
  branches: typeof db.branches,
  ownerType: "individual" | "business",
  role: RoleId,
  userId: string,
): DashboardView {
  const artistId = role === "artist" ? userId : null;
  const scoped = db.bookings.filter((item) => {
    if (item.organizationId !== branch.organizationId || item.branchId !== branch.id) {
      return false;
    }
    if (instantDate(item.startsAt, branch.timezone) !== date) {
      return false;
    }
    return artistId ? item.artistId === artistId : true;
  });
  const day = branch.hours[weekdayOf(date, branch.timezone)];
  const metrics = dayMetrics(date, branch, artistId);
  const orgBookings = db.bookings.filter((item) => item.organizationId === branch.organizationId);
  const rows = scoped
    .slice()
    .sort((left, right) => left.startsAt.localeCompare(right.startsAt))
    .map((item) => ({
      id: item.id,
      time: clock(item.startsAt, branch.timezone),
      clientId: item.clientId,
      clientName: db.clients.find((client) => client.id === item.clientId)?.displayName ?? item.clientId,
      serviceName: db.services.find((service) => service.id === item.serviceId)?.name ?? item.serviceId,
      artistName: personName(item.artistId),
      status: item.status satisfies BookingStatus,
    }));
  const compare =
    ownerType === "business" &&
    (role === "owner" || role === "manager" || role === "finance") &&
    branches.length >= 2;
  return {
    date,
    branchId: branch.id,
    branches: branches.map((item) => ({ id: item.id, name: item.name })),
    closed: day.closed,
    nextOpenDate: day.closed ? nextOpenDay(branch.hours, branch.timezone, date) : null,
    utilization: metrics.utilization,
    revenue: { amountMinor: metrics.revenueMinor, currency: "USD" },
    cancellations: metrics.cancellations,
    trend: buildTrend(date, branch, artistId),
    branchComparison: compare ? buildBranchSeries(date, branches) : null,
    tasks: rows.filter((item) => item.status === "pending"),
    timeline: rows,
    checklist: orgBookings.length === 0 ? checklist(branch.organizationId) : null,
  };
}

function checklist(organizationId: string) {
  const hasService = db.services.some((item) => item.organizationId === organizationId);
  return [
    { id: "publishProfile", done: false },
    { id: "addService", done: hasService },
    { id: "configureCalendar", done: false },
    { id: "setTaxes", done: false },
    { id: "connectPayments", done: false },
    { id: "testBooking", done: false },
    { id: "enableNotifications", done: false },
  ];
}
