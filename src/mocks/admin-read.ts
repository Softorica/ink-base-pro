import { formatMinor } from "@/lib/money";
import { db } from "@/mocks/db";

const ATTENTION = new Set(["requirements_pending", "rejected", "suspended"]);

function tenants() {
  return db.organizations.filter((item) => !item.platform);
}

function subscriptionFor(organizationId: string) {
  return db.subscriptions.find((item) => item.organizationId === organizationId) ?? null;
}

function planFor(planId: string) {
  return db.plans.find((item) => item.id === planId) ?? null;
}

function usage(organizationId: string) {
  const organization = db.organizations.find((item) => item.id === organizationId);
  if (!organization || organization.summaryOnly) {
    return {
      clients: organization?.usageClients ?? 0,
      bookings: organization?.usageBookings ?? 0,
      seats: organization?.usageSeats ?? 0,
      branches: organization?.usageBranches ?? 0,
    };
  }
  return {
    clients: db.clients.filter((item) => item.organizationId === organizationId).length,
    bookings: db.bookings.filter((item) => item.organizationId === organizationId).length,
    seats: db.memberships.filter((item) => item.organizationId === organizationId && item.status === "active").length,
    branches: db.branches.filter((item) => item.organizationId === organizationId).length,
  };
}

function audits(tenantId = "") {
  return db.auditLog
    .filter((item) => !tenantId || item.tenantId === tenantId)
    .slice(-8)
    .reverse()
    .map((item) => ({ id: item.id, action: item.action, reason: item.reason, at: item.at, before: item.before, after: item.after }));
}

export function overview() {
  const list = tenants();
  const plans = new Map<string, number>();
  let mrrMinor = 0;
  for (const organization of list) {
    const subscription = subscriptionFor(organization.id);
    const plan = planFor(subscription?.planId ?? "");
    if (plan) {
      plans.set(plan.name, (plans.get(plan.name) ?? 0) + 1);
    }
    if (subscription?.status === "active") {
      mrrMinor += subscription.priceMinor || plan?.monthlyPriceCents || 0;
    }
  }
  return {
    tenants: {
      active: list.filter((item) => item.tenantState === "active").length,
      trial: list.filter((item) => item.tenantState === "trial").length,
      suspended: list.filter((item) => item.tenantState === "suspended").length,
    },
    plans: [...plans.entries()].map(([name, count]) => ({ name, count })),
    mrrMinor,
    mrr: formatMinor(mrrMinor, "USD"),
    incidents: db.subscriptions.filter((item) => item.status === "past_due").length + db.connectAccounts.filter((item) => ATTENTION.has(item.status)).length,
    queue: db.connectRequests.filter((item) => item.status === "queued").length,
    actions: audits(),
  };
}

export function tenantList(query: string, state: string) {
  const needle = query.trim().toLowerCase();
  return tenants()
    .filter((item) => !state || item.tenantState === state)
    .filter((item) => !needle || item.displayName.toLowerCase().includes(needle))
    .map((item) => {
      const subscription = subscriptionFor(item.id);
      const plan = planFor(subscription?.planId ?? "");
      return {
        id: item.id,
        name: item.displayName,
        tenantState: item.tenantState,
        plan: plan?.name ?? "",
        subscription: subscription?.status ?? "inactive",
      };
    });
}

export function tenantDetail(id: string) {
  const organization = tenants().find((item) => item.id === id);
  if (!organization) {
    return null;
  }
  const subscription = subscriptionFor(id);
  const plan = planFor(subscription?.planId ?? "");
  const counts = usage(id);
  const account = db.connectAccounts.find((item) => item.organizationId === id);
  return {
    id: organization.id,
    name: organization.displayName,
    tenantState: organization.tenantState,
    plan: plan?.name ?? "",
    subscription: subscription?.status ?? "inactive",
    renewalOn: subscription?.renewalOn ?? "",
    usage: counts,
    quotas: {
      seats: organization.seatQuota || plan?.seats || 0,
      branches: organization.branchQuota || plan?.branches || 0,
    },
    supportFlags: organization.supportFlags,
    connectStatus: account?.status ?? "not_started",
    trialEndsOn: organization.trialEndsOn,
    featureOverrides: organization.featureOverrides,
    supportAccessUntil: organization.supportAccessUntil,
    actions: audits(id),
  };
}

export function planCatalog() {
  return db.plans.map((plan) => ({
    id: plan.id,
    name: plan.name,
    seats: plan.seats,
    branches: plan.branches,
    trialDays: plan.trialDays,
    price: (plan.monthlyPriceCents / 100).toFixed(2),
    features: plan.features.join(", "),
  }));
}

export function subscriptionList() {
  const rows = db.subscriptions
    .filter((item) => !db.organizations.find((org) => org.id === item.organizationId)?.platform)
    .map((item) => ({
      id: item.id,
      tenant: db.organizations.find((org) => org.id === item.organizationId)?.displayName ?? item.organizationId,
      plan: planFor(item.planId)?.name ?? item.planId,
      price: formatMinor(item.priceMinor || planFor(item.planId)?.monthlyPriceCents || 0, item.currency || "USD"),
      status: item.status,
      renewalOn: item.renewalOn,
      dunning: item.status === "past_due",
    }));
  const paid = db.platformInvoices.filter((item) => item.status === "paid");
  return {
    rows,
    paidCount: paid.length,
    paid: formatMinor(paid.reduce((sum, item) => sum + item.amountMinor, 0), "USD"),
  };
}

export function connectQueue() {
  return db.connectRequests.map((request) => {
    const account = db.connectAccounts.find((item) => item.organizationId === request.organizationId);
    return {
      id: request.id,
      tenant: db.organizations.find((item) => item.id === request.organizationId)?.displayName ?? request.organizationId,
      requestStatus: request.status,
      providerStatus: account?.status ?? "not_started",
      message: request.message,
      history: request.history,
    };
  });
}
