import { commissionBase, commissionMinor, periodKey } from "@/lib/commission";
import { bookingSchema, type Booking } from "@/schemas/entities";
import { claimSchema, commissionStatementSchema, dayCloseSchema, expenseSchema, policySchema, type Claim, type CommissionStatement, type DayClose, type Expense, type Policy } from "@/schemas/finance-ops";
import { paymentSchema, type Payment } from "@/schemas/payments";

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

const AMOUNTS = [2500, 1000, 80000, 4500, 3000, 1200, 600, 2000, 900, 1500] as const;
const CATEGORIES = ["supplies", "supplies", "rent", "utilities", "marketing", "other", "supplies", "rent", "utilities", "marketing"] as const;
const VENDORS = ["Ink Supply Co", "Needle Club", "Eastside Rent", "City Power", "Poster Shop", "Coffee Run", "Glove Carton", "Storage Unit", "Water Office", "Flyer Press"] as const;

function expensesFor(organizationId: string, prefix: string, branchId: string): Expense[] {
  return AMOUNTS.map((amountMinor, index) => expenseSchema.parse({
    id: `exp_${prefix}_${index + 1}`,
    organizationId,
    branchId,
    category: CATEGORIES[index],
    vendor: VENDORS[index],
    amountMinor,
    spentOn: day(-index - 1),
    receiptName: index === 0 ? "ink-order.pdf" : "",
    receiptBytes: index === 0 ? 12000 : 0,
  }));
}

function visit(id: string, organizationId: string, branchId: string, clientId: string, artistId: string, serviceId: string, period: string): Booking {
  return bookingSchema.parse({
    id,
    organizationId,
    branchId,
    clientId,
    serviceId,
    artistId,
    startsAt: `${period}-15T18:00:00Z`,
    durationMinutes: 60,
    status: "completed",
    notes: "",
    station: "Chair 1",
    depositStatus: "pending",
    depositAmountCents: 0,
    holdExpiresAt: null,
    history: [],
    version: 1,
  });
}

function tender(id: string, organizationId: string, branchId: string, bookingId: string, amountMinor: number, refundedMinor: number, period: string): Payment {
  return paymentSchema.parse({
    id,
    organizationId,
    branchId,
    bookingId,
    amountMinor,
    refundedMinor,
    status: refundedMinor > 0 ? "partially_refunded" : "verified",
    tender: "cash",
    createdOn: `${period}-15`,
  });
}

const previous = periodKey(-1);
const current = periodKey(0);

function pair(prefix: string, organizationId: string, branchId: string, clientId: string, artistId: string, serviceId: string) {
  const past = visit(`bkg_${prefix}_comm_prev`, organizationId, branchId, clientId, artistId, serviceId, previous);
  const now = visit(`bkg_${prefix}_comm_now`, organizationId, branchId, clientId, artistId, serviceId, current);
  const pastPay = tender(`pay_${prefix}_comm_prev`, organizationId, branchId, past.id, 20000, 2000, previous);
  const nowPay = tender(`pay_${prefix}_comm_now`, organizationId, branchId, now.id, 10000, 0, current);
  return { visits: [past, now], payments: [pastPay, nowPay] };
}

const northlineWork = pair("nl", "org_northline", "br_northline", "cli_alex", "usr_maya", "svc_flash");
const harborWork = pair("hb", "org_harbor", "br_ballard", "cli_noah", "usr_avery", "svc_custom");

export const commissionVisits: Booking[] = [...northlineWork.visits, ...harborWork.visits];
export const commissionPayments: Payment[] = [...northlineWork.payments, ...harborWork.payments];

function statement(organizationId: string, artistId: string, period: string, rateBps: number, approved: boolean): CommissionStatement {
  const baseMinor = commissionBase(commissionVisits, commissionPayments, artistId, period);
  return commissionStatementSchema.parse({
    id: `cst_${organizationId}_${artistId}_${period}`,
    organizationId,
    artistId,
    period,
    rateBps,
    baseMinor,
    commissionMinor: commissionMinor(baseMinor, rateBps),
    status: approved ? "approved" : "open",
    paidOn: approved ? day(-3) : "",
  });
}

export const commissionStatements: CommissionStatement[] = [
  statement("org_northline", "usr_maya", previous, 2000, true),
  statement("org_northline", "usr_maya", current, 2000, false),
  statement("org_harbor", "usr_avery", previous, 2000, true),
  statement("org_harbor", "usr_avery", current, 2000, false),
  statement("org_harbor", "usr_rowan", previous, 1000, true),
  statement("org_harbor", "usr_rowan", current, 1000, false),
];

function policiesFor(organizationId: string, prefix: string, carrier: string): { policies: Policy[]; claims: Claim[] } {
  const soon = policySchema.parse({
    id: `pol_${prefix}_soon`,
    organizationId,
    carrier,
    policyNumber: `${prefix.toUpperCase()}-440`,
    coverage: "General liability",
    startsOn: day(-200),
    expiresOn: day(20),
    documentName: "liability.pdf",
  });
  const later = policySchema.parse({
    id: `pol_${prefix}_later`,
    organizationId,
    carrier,
    policyNumber: `${prefix.toUpperCase()}-441`,
    coverage: "Property",
    startsOn: day(-30),
    expiresOn: day(400),
    documentName: "property.pdf",
  });
  const claim = claimSchema.parse({
    id: `clm_${prefix}_1`,
    organizationId,
    policyId: soon.id,
    openedOn: day(-10),
    summary: "Slip and fall",
    status: "open",
  });
  return { policies: [soon, later], claims: [claim] };
}

const northlineCover = policiesFor("org_northline", "nl", "Northline Mutual");
const harborCover = policiesFor("org_harbor", "hb", "Harbor Mutual");

export const policies: Policy[] = [...northlineCover.policies, ...harborCover.policies];
export const claims: Claim[] = [...northlineCover.claims, ...harborCover.claims];

function closes(organizationId: string, prefix: string, branchId: string): DayClose[] {
  return [-1, -2, -3].map((offset) => dayCloseSchema.parse({
    id: `cls_${prefix}_${Math.abs(offset)}`,
    organizationId,
    branchId,
    day: day(offset),
    expectedMinor: 0,
    countedMinor: offset === -3 ? 500 : 0,
    reason: offset === -3 ? "Drawer was short at lockup." : "",
    closed: true,
  }));
}

export const expenses: Expense[] = [
  ...expensesFor("org_northline", "nl", "br_northline"),
  ...expensesFor("org_harbor", "hb", "br_capitol"),
];
export const dayCloses: DayClose[] = [
  ...closes("org_northline", "nl", "br_northline"),
  ...closes("org_harbor", "hb", "br_capitol"),
];
