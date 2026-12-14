import { z } from "zod";

import { DRAFT_STORAGE_KEY } from "@/mocks/onboarding/draft-store";
import { SCENARIO_STORAGE_KEY } from "@/stores/mock-scenario-store";

export const MOCK_STORAGE_KEY = "inkbase-mock-db-v1";
const VERSION = 1;
const SESSION_KEY = "inkbase-session";

const accountSchema = z.object({
  id: z.string().min(1),
  email: z.string().min(1),
  name: z.string(),
  password: z.string(),
  verifiedAt: z.string().nullable(),
  mfaEnabled: z.boolean(),
  recoveryCodes: z.array(z.string()),
  failedLogins: z.number().int(),
  locked: z.boolean(),
  forbidden: z.boolean(),
  resendCount: z.number().int(),
  resendAvailableAt: z.number(),
});

const tokenSchema = z.object({
  token: z.string().min(1),
  email: z.string().min(1),
  purpose: z.enum(["verify", "reset"]),
  status: z.enum(["valid", "expired", "used"]),
  expiresAt: z.number(),
});

const envelopeSchema = z.object({
  version: z.literal(VERSION),
  users: z.array(z.unknown()),
  organizations: z.array(z.unknown()),
  branches: z.array(z.unknown()),
  memberships: z.array(z.unknown()),
  services: z.array(z.unknown()),
  clients: z.array(z.unknown()).default([]),
  segments: z.array(z.unknown()).default([]),
  bookings: z.array(z.unknown()).default([]),
  waitlist: z.array(z.unknown()).default([]),
  profiles: z.array(z.unknown()).default([]),
  eligibility: z.array(z.unknown()).default([]),
  embeds: z.array(z.unknown()).default([]),
  inquiries: z.array(z.unknown()).default([]),
  projects: z.array(z.unknown()).default([]),
  formTemplates: z.array(z.unknown()).default([]),
  issuedForms: z.array(z.unknown()).default([]),
  sessions: z.array(z.unknown()).default([]),
  taxProfiles: z.array(z.unknown()).default([]),
  quotes: z.array(z.unknown()).default([]),
  invoices: z.array(z.unknown()).default([]),
  payments: z.array(z.unknown()).default([]),
  ledger: z.array(z.unknown()).default([]),
  creditNotes: z.array(z.unknown()).default([]),
  refunds: z.array(z.unknown()).default([]),
  statementLines: z.array(z.unknown()).default([]),
  disputes: z.array(z.unknown()).default([]),
  providerEvents: z.array(z.unknown()).default([]),
  expenses: z.array(z.unknown()).default([]),
  commissionStatements: z.array(z.unknown()).default([]),
  policies: z.array(z.unknown()).default([]),
  claims: z.array(z.unknown()).default([]),
  dayCloses: z.array(z.unknown()).default([]),
  stockItems: z.array(z.unknown()).default([]),
  lots: z.array(z.unknown()).default([]),
  movements: z.array(z.unknown()).default([]),
  lotLinks: z.array(z.unknown()).default([]),
  suppliers: z.array(z.unknown()).default([]),
  purchaseOrders: z.array(z.unknown()).default([]),
  hygieneLogs: z.array(z.unknown()).default([]),
  giftCards: z.array(z.unknown()).default([]),
  promoCredits: z.array(z.unknown()).default([]),
  wallets: z.array(z.unknown()).default([]),
  loyaltyRules: z.array(z.unknown()).default([]),
  promotions: z.array(z.unknown()).default([]),
  connectAccounts: z.array(z.unknown()).default([]),
  connectRequests: z.array(z.unknown()).default([]),
  paymentSettings: z.array(z.unknown()).default([]),
  subscriptions: z.array(z.unknown()).default([]),
  platformInvoices: z.array(z.unknown()).default([]),
  aftercarePlans: z.array(z.unknown()).default([]),
  careRecords: z.array(z.unknown()).default([]),
  plans: z.array(z.unknown()).default([]),
  auditLog: z.array(z.unknown()).default([]),
  flags: z.array(z.unknown()).default([]),
  webhooks: z.array(z.unknown()).default([]),
  tickets: z.array(z.unknown()).default([]),
  incidents: z.array(z.unknown()).default([]),
  recoverySteps: z.array(z.unknown()).default([]),
  dataRequests: z.array(z.unknown()).default([]),
  retention: z.array(z.unknown()).default([]),
  accessReviews: z.array(z.unknown()).default([]),
  invitations: z.array(z.unknown()).default([]),
  artistProfiles: z.array(z.unknown()).default([]),
  leaves: z.array(z.unknown()).default([]),
  authSessions: z.array(z.unknown()).default([]),
  roleGrants: z.array(z.unknown()).default([]),
  messageTemplates: z.array(z.unknown()).default([]),
  mailDomains: z.array(z.unknown()).default([]),
  deliveries: z.array(z.unknown()).default([]),
  studioPrefs: z.array(z.unknown()).default([]),
  integrations: z.array(z.unknown()).default([]),
  apiKeys: z.array(z.unknown()).default([]),
  hookEndpoints: z.array(z.unknown()).default([]),
  automationRules: z.array(z.unknown()).default([]),
  executions: z.array(z.unknown()).default([]),
  accounts: z.array(accountSchema),
  tokens: z.array(tokenSchema),
});

export type MockAccount = z.infer<typeof accountSchema>;
export type MockToken = z.infer<typeof tokenSchema>;
export type MockEnvelope = z.infer<typeof envelopeSchema>;

export function readMockEnvelope(): MockEnvelope | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(MOCK_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = envelopeSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function writeMockEnvelope(envelope: Omit<MockEnvelope, "version">) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify({ version: VERSION, ...envelope }));
}

export function changedById<T extends { id: string }>(live: T[], seed: readonly T[]) {
  const seedById = new Map(seed.map((item) => [item.id, JSON.stringify(item)]));
  return live.filter((item) => seedById.get(item.id) !== JSON.stringify(item));
}

export function applyRecords<T extends { id: string }>(schema: z.ZodType<T>, target: T[], incoming: unknown[]) {
  for (const raw of incoming) {
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      continue;
    }
    const record = parsed.data;
    const index = target.findIndex((item) => item.id === record.id);
    if (index >= 0) {
      target[index] = record;
    } else {
      target.push(record);
    }
  }
}

export function resetMockData() {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(MOCK_STORAGE_KEY);
  window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SCENARIO_STORAGE_KEY);
  window.location.reload();
}
