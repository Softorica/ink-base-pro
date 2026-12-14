import { handleAuth, warmMockAuth } from "@/mocks/auth/dispatch";
import { handleClients } from "@/mocks/client-api";
import { handleAftercare } from "@/mocks/aftercare-api";
import { handleKiosk } from "@/mocks/kiosk-api";
import { handleInquiries } from "@/mocks/inquiry-api";
import { handleForms } from "@/mocks/form-api";
import { handleReception, handleSessions } from "@/mocks/session-api";
import { handleQuotes } from "@/mocks/quote-api";
import { handleInvoices } from "@/mocks/invoice-api";
import { handlePayments } from "@/mocks/payment-api";
import { handleReconciliation } from "@/mocks/reconciliation-api";
import { handleCommissions, handleDayClose, handleExpenses, handleInsurance } from "@/mocks/finance-api";
import { handleAdmin } from "@/mocks/admin-api";
import { handleAccount } from "@/mocks/account-api";
import { handleInvitation } from "@/mocks/invite-api";
import { handleSettings } from "@/mocks/settings-api";
import { handleTeam } from "@/mocks/team-api";
import { flagState } from "@/mocks/governance-api";
import { handleConnect } from "@/mocks/connect-api";
import { handlePortal } from "@/mocks/portal-api";
import { handleInventory } from "@/mocks/inventory-api";
import { handleSubscription } from "@/mocks/subscription-api";
import { handleLoyalty } from "@/mocks/loyalty-api";
import { handleTax } from "@/mocks/tax-api";
import { handleProjects } from "@/mocks/project-api";
import { handleBookings } from "@/mocks/booking-api";
import { handleAutomation } from "@/mocks/automation-api";
import { handleDashboard } from "@/mocks/dashboard";
import { handleReports } from "@/mocks/reports-api";
import { handlePortfolio } from "@/mocks/portfolio-api";
import { handleProfile } from "@/mocks/profile-api";
import { handleEmbed, routePublic } from "@/mocks/public-api";
import { handleServices } from "@/mocks/service-api";
import { handleWaitlist } from "@/mocks/waitlist-api";
import { handleOnboarding } from "@/mocks/onboarding/dispatch";
import { readCollection, readRecord, type MockCollection } from "@/mocks/db";
import { latencyFor, scenarioError } from "@/lib/api/scenario";
import { getMockScenario } from "@/stores/mock-scenario-store";
import type { ApiErrorBody, ApiSuccess } from "@/schemas/common";

const COLLECTIONS = new Set<MockCollection>([
  "users",
  "organizations",
  "branches",
  "memberships",
  "roles",
  "services",
  "clients",
  "bookings",
  "plans",
]);

export class ApiError extends Error {
  readonly code: string;
  readonly fields: Record<string, string[]>;
  readonly requestId: string;

  constructor(error: ApiErrorBody, requestId: string) {
    super(error.message);
    this.name = "ApiError";
    this.code = error.code;
    this.fields = error.fields;
    this.requestId = requestId;
  }
}

function createRequestId() {
  return `req_${crypto.randomUUID()}`;
}

function wait(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function isCheckoutPath(path: string) {
  return (
    path.startsWith("/onboarding/checkout") ||
    path.startsWith("/onboarding/webhook") ||
    path.includes("/checkout") ||
    path.includes("/payments/verify") ||
    path.includes("/portal/payments/checkout") ||
    path.includes("/portal/payments/") ||
    path.includes("/connect/provider")
  );
}

function isCollection(value: string): value is MockCollection {
  return COLLECTIONS.has(value as MockCollection);
}

function lookup(path: string): { data: unknown } | { error: ApiErrorBody } {
  const [name, id] = path.replace(/^\//, "").split("/");
  if (!name || !isCollection(name)) {
    return {
      error: {
        code: "NOT_FOUND",
        message: "No mock resource matches this path.",
        fields: { path: ["Unknown resource"] },
      },
    };
  }
  if (!id) {
    return { data: readCollection(name) };
  }
  const record = readRecord(name, id);
  if (!record) {
    return {
      error: {
        code: "NOT_FOUND",
        message: "That record is not in the mock data.",
        fields: { id: ["Unknown id"] },
      },
    };
  }
  return { data: record };
}

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
};

export function prepareMockAuth() {
  warmMockAuth();
}

export async function apiRequest<T>(path: string, options?: RequestOptions): Promise<ApiSuccess<T>> {
  const scenario = getMockScenario();
  const requestId = createRequestId();
  await wait(latencyFor(scenario));
  if (scenario === "error" && !isCheckoutPath(path)) {
    throw new ApiError(scenarioError(), requestId);
  }
  const result = path.startsWith("/auth")
    ? handleAuth(path, options?.method ?? "GET", options?.body)
    : path.startsWith("/onboarding")
      ? handleOnboarding(path, options?.method ?? "GET", options?.body)
      : path.startsWith("/portal")
        ? handlePortal(path, options?.method ?? "GET", options?.body)
      : path.startsWith("/dashboard")
        ? handleDashboard(path)
        : path.startsWith("/calendar") || path.startsWith("/bookings")
          ? handleBookings(path, options?.method ?? "GET", options?.body)
          : path.startsWith("/waitlist")
            ? handleWaitlist(path, options?.method ?? "GET", options?.body)
            : path.startsWith("/clients")
              ? handleClients(path, options?.method ?? "GET", options?.body)
              : path.startsWith("/inquiries")
                ? handleInquiries(path, options?.method ?? "GET", options?.body)
                : path.startsWith("/projects")
                  ? handleProjects(path, options?.method ?? "GET", options?.body)
                    : path.startsWith("/tax")
                      ? handleTax(path, options?.method ?? "GET", options?.body)
                      : path.startsWith("/expenses")
                        ? handleExpenses(path, options?.method ?? "GET", options?.body)
                        : path.startsWith("/commissions")
                        ? handleCommissions(path, options?.method ?? "GET")
                        : path.startsWith("/insurance")
                          ? handleInsurance(path, options?.method ?? "GET", options?.body)
                          : path.startsWith("/day-close")
                            ? handleDayClose(path, options?.method ?? "GET", options?.body)
                            : path.startsWith("/inventory")
                              ? handleInventory(path, options?.method ?? "GET", options?.body)
                              : path.startsWith("/loyalty")
                                ? handleLoyalty(path, options?.method ?? "GET", options?.body)
                                  : path.startsWith("/admin")
                                    ? handleAdmin(path, options?.method ?? "GET", options?.body)
                                    : path.startsWith("/settings")
                                      ? handleSettings(path, options?.method ?? "GET", options?.body)
                                      : path.startsWith("/team")
                                        ? handleTeam(path, options?.method ?? "GET", options?.body)
                                        : path.startsWith("/account")
                                          ? handleAccount(path, options?.method ?? "GET", options?.body)
                                          : path.startsWith("/invitations")
                                            ? handleInvitation(path, options?.method ?? "GET", options?.body)
                                  : path.startsWith("/reports")
                                    ? handleReports(path)
                                    : path.startsWith("/automation")
                                      ? handleAutomation(path, options?.method ?? "GET", options?.body)
                                  : path.startsWith("/flags")
                                    ? flagState(path.split("/")[2] ?? "")
                                  : path.startsWith("/connect")
                                  ? handleConnect(path, options?.method ?? "GET", options?.body)
                                  : path.startsWith("/subscription")
                                    ? handleSubscription(path, options?.method ?? "GET", options?.body)
                            : path.startsWith("/reconciliation")
                        ? handleReconciliation(path, options?.method ?? "GET", options?.body)
                        : path.startsWith("/payments")
                        ? handlePayments(path, options?.method ?? "GET", options?.body)
                        : path.startsWith("/invoices")
                        ? handleInvoices(path, options?.method ?? "GET", options?.body)
                        : path.startsWith("/quotes")
                        ? handleQuotes(path, options?.method ?? "GET", options?.body)
                        : path.startsWith("/aftercare")
                          ? handleAftercare(path, options?.method ?? "GET")
                        : path.startsWith("/kiosk")
                          ? handleKiosk(path, options?.method ?? "GET", options?.body)
                        : path.startsWith("/forms")
                    ? handleForms(path, options?.method ?? "GET", options?.body)
                    : path.startsWith("/reception")
                      ? handleReception(path, options?.method ?? "GET", options?.body)
                      : path.startsWith("/sessions")
                        ? handleSessions(path, options?.method ?? "GET", options?.body)
            : path.startsWith("/services")
              ? handleServices(path, options?.method ?? "GET", options?.body)
              : path.startsWith("/portfolio")
                ? handlePortfolio(path, options?.method ?? "GET", options?.body)
              : path.startsWith("/profile")
                ? handleProfile(path, options?.method ?? "GET", options?.body)
                : path.startsWith("/public")
                  ? routePublic(path, options?.method ?? "GET", options?.body)
                  : path.startsWith("/embed")
                    ? handleEmbed(path, options?.method ?? "GET", options?.body)
                    : lookup(path);
  if ("error" in result) {
    throw new ApiError(result.error, requestId);
  }
  return { data: result.data as T, requestId };
}
