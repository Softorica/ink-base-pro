import { featureOn } from "@/lib/flags";
import { formatMinor } from "@/lib/money";
import { can } from "@/lib/permissions";
import { instantDate } from "@/lib/studio-dates";
import { denied } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import { useSessionStore } from "@/stores/session-store";

export function handleReports(path: string) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !session.organizationId) return denied();
  const financial = can(session.role, "studio.reports", session.organizationId);
  const scoped = session.role === "artist" || session.role === "receptionist" || session.role === "manager";
  if (!financial && !scoped) return denied();
  const url = new URL(path, "http://mock.local");
  const from = url.searchParams.get("from") || "2026-11-01";
  const to = url.searchParams.get("to") || "2026-12-31";
  const branchId = url.searchParams.get("branchId") || "";
  const serviceId = url.searchParams.get("serviceId") || "";
  const staffId = session.role === "artist" ? session.userId : url.searchParams.get("staffId") || "";
  const status = url.searchParams.get("status") || "";
  const organizationId = session.organizationId;
  const bookings = db.bookings.filter((item) => {
    if (item.organizationId !== organizationId || item.station === "Policy") return false;
    const branch = db.branches.find((row) => row.id === item.branchId);
    const day = instantDate(item.startsAt, branch?.timezone ?? "UTC");
    if (day < from || day > to) return false;
    if (branchId && item.branchId !== branchId) return false;
    if (serviceId && item.serviceId !== serviceId) return false;
    if (staffId && item.artistId !== staffId) return false;
    if (status && item.status !== status) return false;
    return true;
  });
  const payments = db.payments.filter((item) => item.organizationId === organizationId && item.createdOn >= from && item.createdOn <= to && (!branchId || item.branchId === branchId));
  const verified = payments.filter((item) => item.status === "verified").reduce((sum, item) => sum + item.amountMinor, 0);
  const pending = payments.filter((item) => item.status === "pending").reduce((sum, item) => sum + item.amountMinor, 0);
  const refunds = payments.reduce((sum, item) => sum + item.refundedMinor, 0);
  const paidInvoices = new Set(payments.filter((item) => item.status === "verified").map((item) => item.invoiceId));
  const tax = db.invoices.filter((item) => paidInvoices.has(item.id)).reduce((sum, item) => sum + item.snapshots.reduce((taxSum, snap) => taxSum + snap.taxMinor, 0), 0);
  const counts = bookings.reduce<Record<string, number>>((map, item) => ({ ...map, [item.status]: (map[item.status] ?? 0) + 1 }), {});
  const artists = new Map<string, { name: string; minutes: number; commissionMinor: number }>();
  for (const booking of bookings) {
    if (booking.status === "cancelled") continue;
    const current = artists.get(booking.artistId) ?? { name: artistName(booking.artistId), minutes: 0, commissionMinor: 0 };
    current.minutes += booking.durationMinutes;
    artists.set(booking.artistId, current);
  }
  for (const statement of db.commissionStatements) {
    if (statement.organizationId !== organizationId) continue;
    if (staffId && statement.artistId !== staffId) continue;
    const current = artists.get(statement.artistId) ?? { name: artistName(statement.artistId), minutes: 0, commissionMinor: 0 };
    current.commissionMinor += statement.commissionMinor;
    artists.set(statement.artistId, current);
  }
  const inquiries = db.inquiries.filter((item) => item.organizationId === organizationId);
  const booked = inquiries.filter((item) => item.stage === "booked").length;
  const span = Math.max(1, Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000) + 1);
  const previousTo = addDays(from, -1);
  const previousFrom = addDays(previousTo, 1 - span);
  const previousVerified = db.payments.filter((item) => item.organizationId === organizationId && item.status === "verified" && item.createdOn >= previousFrom && item.createdOn <= previousTo && (!branchId || item.branchId === branchId)).reduce((sum, item) => sum + item.amountMinor, 0);
  const showMoney = financial && session.role !== "receptionist";
  return {
    data: {
      financial: showMoney,
      exportEnabled: featureOn(organizationId, "reports-export"),
      owner: session.role === "owner",
      verified: showMoney ? formatMinor(verified, "USD") : "",
      pending: showMoney ? formatMinor(pending, "USD") : "",
      refunds: showMoney ? formatMinor(refunds, "USD") : "",
      tax: showMoney ? formatMinor(tax, "USD") : "",
      previousVerified: showMoney ? formatMinor(previousVerified, "USD") : "",
      counts,
      noShows: counts.no_show ?? 0,
      artists: [...artists.values()].map((item) => ({ ...item, commissionMinor: showMoney || session.role === "artist" ? item.commissionMinor : -1 })),
      inquiries: inquiries.length,
      booked,
      hidden: session.role === "receptionist" ? "Financial figures are hidden." : "",
      branches: db.branches.filter((item) => item.organizationId === organizationId && item.status !== "disabled").map((item) => ({ id: item.id, name: item.name })),
      services: db.services.filter((item) => item.organizationId === organizationId).map((item) => ({ id: item.id, name: item.name })),
      staff: db.memberships.filter((item) => item.organizationId === organizationId && item.status === "active" && item.role !== "client" && (session.role !== "artist" || item.userId === session.userId)).map((item) => ({ id: item.userId, name: artistName(item.userId) })),
    },
  };
}

function artistName(userId: string) {
  const email = db.users.find((item) => item.id === userId)?.email ?? userId;
  const local = email.split("@")[0] ?? email;
  return local.charAt(0).toUpperCase() + local.slice(1);
}

function addDays(day: string, amount: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}
