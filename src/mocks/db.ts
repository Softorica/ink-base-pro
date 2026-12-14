import { z } from "zod";

import { summaryConnect, summaryOrganizations, summaryRequests, summarySubscriptions } from "@/mocks/admin-seed";
import { accessReviews, auditHistory, dataRequests, flags, incidents, recoverySteps, retention, tickets, webhooks } from "@/mocks/governance-seed";
import { aftercarePlans, careRecords } from "@/mocks/aftercare-seed";
import { bookings } from "@/mocks/bookings";
import { claims, commissionPayments, commissionStatements, commissionVisits, dayCloses, expenses, policies } from "@/mocks/finance-ops";
import { hygieneLogs, lots, purchaseOrders, stockItems, suppliers } from "@/mocks/inventory-seed";
import { giftCards, loyaltyRules, promoCredits, promotions, wallets } from "@/mocks/loyalty-seed";
import { connectAccounts, paymentSettings } from "@/mocks/connect-seed";
import { platformInvoices, subscriptions } from "@/mocks/subscription-seed";
import { branches } from "@/mocks/branches";
import { clientSegments, clients } from "@/mocks/clients";
import { formTemplates, issuedForms } from "@/mocks/forms";
import { quotes } from "@/mocks/quotes";
import { taxProfiles } from "@/mocks/tax";
import { invoices } from "@/mocks/invoices";
import { payments, seedLedger } from "@/mocks/payments";
import { creditNotes, disputes, providerEvents, refunds, statementLines } from "@/mocks/reconciliation";
import { inquiries } from "@/mocks/inquiries";
import { projects } from "@/mocks/projects";
import { memberships } from "@/mocks/memberships";
import { organizations } from "@/mocks/organizations";
import { plans } from "@/mocks/plans";
import { profiles } from "@/mocks/profiles";
import { roles } from "@/mocks/roles";
import { services } from "@/mocks/services";
import { users } from "@/mocks/users";
import {
  applyRecords,
  changedById,
  readMockEnvelope,
  writeMockEnvelope,
  type MockAccount,
  type MockToken,
} from "@/mocks/persist";
import {
  bookingSchema,
  branchSchema,
  clientSchema,
  membershipSchema,
  organizationSchema,
  roleSchema,
  serviceSchema,
  userSchema,
  waitlistEntrySchema,
} from "@/schemas/entities";
import { embedSettingsSchema } from "@/schemas/embed";
import { clientSegmentSchema } from "@/schemas/clients";
import { inquirySchema } from "@/schemas/inquiries";
import { formTemplateSchema, issuedFormSchema } from "@/schemas/forms";
import { sessionSchema } from "@/schemas/sessions";
import { taxProfileSchema } from "@/schemas/tax";
import { quoteSchema } from "@/schemas/quotes";
import { invoiceSchema } from "@/schemas/invoices";
import { ledgerEntrySchema, paymentSchema } from "@/schemas/payments";
import { creditNoteSchema, disputeSchema, providerEventSchema, refundSchema, statementLineSchema } from "@/schemas/reconciliation";
import { claimSchema, commissionStatementSchema, dayCloseSchema, expenseSchema, policySchema } from "@/schemas/finance-ops";
import { hygieneLogSchema, lotLinkSchema, lotSchema, movementSchema, purchaseOrderSchema, stockItemSchema, supplierSchema } from "@/schemas/inventory";
import { giftCardSchema, loyaltyRuleSchema, promoCreditSchema, promotionSchema, walletSchema } from "@/schemas/loyalty";
import { connectAccountSchema, connectRequestSchema, paymentSettingsSchema } from "@/schemas/connect";
import { platformInvoiceSchema, subscriptionSchema } from "@/schemas/subscription";
import { aftercarePlanSchema, careRecordSchema } from "@/schemas/aftercare";
import { auditEntrySchema } from "@/schemas/audit";
import { accessReviewSchema, dataRequestSchema, flagSchema, incidentSchema, recoveryStepSchema, retentionSchema, ticketSchema, webhookSchema } from "@/schemas/governance";
import { projectSchema } from "@/schemas/projects";
import { installGrants } from "@/lib/role-overrides";
import { artistProfiles, authSessions, invitations } from "@/mocks/team-seed";
import { apiKeys, deliveries, hookEndpoints, integrations, mailDomains, messageTemplates, studioPrefs } from "@/mocks/studio-settings-seed";
import { automationRules, executions } from "@/mocks/automation-seed";
import { eligibilityCellSchema } from "@/schemas/eligibility";
import { artistProfileSchema, authSessionSchema, invitationSchema, leaveSchema, roleGrantSchema } from "@/schemas/team";
import { apiKeySchema, deliverySchema, hookEndpointSchema, integrationSchema, mailDomainSchema, messageTemplateSchema, studioPrefSchema } from "@/schemas/studio-settings";
import { automationRuleSchema, executionSchema } from "@/schemas/automation";
import { planSchema } from "@/schemas/plan";
import { studioProfileSchema } from "@/schemas/studio-profile";

export const db = {
  users: z.array(userSchema).parse(users),
  organizations: z.array(organizationSchema).parse([...organizations, ...summaryOrganizations]),
  branches: z.array(branchSchema).parse(branches),
  memberships: z.array(membershipSchema).parse(memberships),
  roles: z.array(roleSchema).parse(roles),
  services: z.array(serviceSchema).parse(services),
  clients: z.array(clientSchema).parse(clients),
  segments: z.array(clientSegmentSchema).parse(clientSegments),
  bookings: z.array(bookingSchema).parse([...bookings, ...commissionVisits]),
  waitlist: [] as z.infer<typeof waitlistEntrySchema>[],
  plans: z.array(planSchema).parse(plans),
  profiles: z.array(studioProfileSchema).parse(profiles),
  eligibility: [] as z.infer<typeof eligibilityCellSchema>[],
  embeds: [] as z.infer<typeof embedSettingsSchema>[],
  inquiries: z.array(inquirySchema).parse(inquiries),
  projects: z.array(projectSchema).parse(projects),
  formTemplates: z.array(formTemplateSchema).parse(formTemplates),
  issuedForms: z.array(issuedFormSchema).parse(issuedForms),
  sessions: [] as z.infer<typeof sessionSchema>[],
  taxProfiles: z.array(taxProfileSchema).parse(taxProfiles),
  quotes: z.array(quoteSchema).parse(quotes),
  invoices: z.array(invoiceSchema).parse(invoices),
  payments: z.array(paymentSchema).parse([...payments, ...commissionPayments]),
  ledger: z.array(ledgerEntrySchema).parse(seedLedger(z.array(paymentSchema).parse(payments))),
  creditNotes: z.array(creditNoteSchema).parse(creditNotes),
  refunds: z.array(refundSchema).parse(refunds),
  statementLines: z.array(statementLineSchema).parse(statementLines),
  disputes: z.array(disputeSchema).parse(disputes),
  providerEvents: z.array(providerEventSchema).parse(providerEvents),
  expenses: z.array(expenseSchema).parse(expenses),
  commissionStatements: z.array(commissionStatementSchema).parse(commissionStatements),
  policies: z.array(policySchema).parse(policies),
  claims: z.array(claimSchema).parse(claims),
  dayCloses: z.array(dayCloseSchema).parse(dayCloses),
  stockItems: z.array(stockItemSchema).parse(stockItems),
  lots: z.array(lotSchema).parse(lots),
  movements: [] as z.infer<typeof movementSchema>[],
  lotLinks: [] as z.infer<typeof lotLinkSchema>[],
  suppliers: z.array(supplierSchema).parse(suppliers),
  purchaseOrders: z.array(purchaseOrderSchema).parse(purchaseOrders),
  hygieneLogs: z.array(hygieneLogSchema).parse(hygieneLogs),
  giftCards: z.array(giftCardSchema).parse(giftCards),
  promoCredits: z.array(promoCreditSchema).parse(promoCredits),
  wallets: z.array(walletSchema).parse(wallets),
  loyaltyRules: z.array(loyaltyRuleSchema).parse(loyaltyRules),
  promotions: z.array(promotionSchema).parse(promotions),
  connectAccounts: z.array(connectAccountSchema).parse([...connectAccounts, ...summaryConnect]),
  connectRequests: z.array(connectRequestSchema).parse(summaryRequests),
  paymentSettings: z.array(paymentSettingsSchema).parse(paymentSettings),
  subscriptions: z.array(subscriptionSchema).parse([...subscriptions, ...summarySubscriptions]),
  platformInvoices: z.array(platformInvoiceSchema).parse(platformInvoices),
  aftercarePlans: z.array(aftercarePlanSchema).parse(aftercarePlans),
  careRecords: z.array(careRecordSchema).parse(careRecords),
  auditLog: z.array(auditEntrySchema).parse(auditHistory),
  flags: z.array(flagSchema).parse(flags),
  webhooks: z.array(webhookSchema).parse(webhooks),
  tickets: z.array(ticketSchema).parse(tickets),
  incidents: z.array(incidentSchema).parse(incidents),
  recoverySteps: z.array(recoveryStepSchema).parse(recoverySteps),
  dataRequests: z.array(dataRequestSchema).parse(dataRequests),
  retention: z.array(retentionSchema).parse(retention),
  accessReviews: z.array(accessReviewSchema).parse(accessReviews),
  invitations: z.array(invitationSchema).parse(invitations),
  artistProfiles: z.array(artistProfileSchema).parse(artistProfiles),
  leaves: [] as z.infer<typeof leaveSchema>[],
  authSessions: z.array(authSessionSchema).parse(authSessions),
  roleGrants: [] as z.infer<typeof roleGrantSchema>[],
  messageTemplates: z.array(messageTemplateSchema).parse(messageTemplates),
  mailDomains: z.array(mailDomainSchema).parse(mailDomains),
  deliveries: z.array(deliverySchema).parse(deliveries),
  studioPrefs: z.array(studioPrefSchema).parse(studioPrefs),
  integrations: z.array(integrationSchema).parse(integrations),
  apiKeys: z.array(apiKeySchema).parse(apiKeys),
  hookEndpoints: z.array(hookEndpointSchema).parse(hookEndpoints),
  automationRules: z.array(automationRuleSchema).parse(automationRules),
  executions: z.array(executionSchema).parse(executions),
};

const seedRecords = {
  users: structuredClone(db.users),
  organizations: structuredClone(db.organizations),
  branches: structuredClone(db.branches),
  memberships: structuredClone(db.memberships),
  services: structuredClone(db.services),
  clients: structuredClone(db.clients),
  segments: structuredClone(db.segments),
  bookings: structuredClone(db.bookings),
  waitlist: structuredClone(db.waitlist),
  profiles: structuredClone(db.profiles),
  eligibility: structuredClone(db.eligibility),
  embeds: structuredClone(db.embeds),
  inquiries: structuredClone(db.inquiries),
  projects: structuredClone(db.projects),
  formTemplates: structuredClone(db.formTemplates),
  issuedForms: structuredClone(db.issuedForms),
  sessions: structuredClone(db.sessions),
  taxProfiles: structuredClone(db.taxProfiles),
  quotes: structuredClone(db.quotes),
  invoices: structuredClone(db.invoices),
  payments: structuredClone(db.payments),
  ledger: structuredClone(db.ledger),
  creditNotes: structuredClone(db.creditNotes),
  refunds: structuredClone(db.refunds),
  statementLines: structuredClone(db.statementLines),
  disputes: structuredClone(db.disputes),
  providerEvents: structuredClone(db.providerEvents),
  expenses: structuredClone(db.expenses),
  commissionStatements: structuredClone(db.commissionStatements),
  policies: structuredClone(db.policies),
  claims: structuredClone(db.claims),
  dayCloses: structuredClone(db.dayCloses),
  stockItems: structuredClone(db.stockItems),
  lots: structuredClone(db.lots),
  movements: structuredClone(db.movements),
  lotLinks: structuredClone(db.lotLinks),
  suppliers: structuredClone(db.suppliers),
  purchaseOrders: structuredClone(db.purchaseOrders),
  hygieneLogs: structuredClone(db.hygieneLogs),
  giftCards: structuredClone(db.giftCards),
  promoCredits: structuredClone(db.promoCredits),
  wallets: structuredClone(db.wallets),
  loyaltyRules: structuredClone(db.loyaltyRules),
  promotions: structuredClone(db.promotions),
  connectAccounts: structuredClone(db.connectAccounts),
  connectRequests: structuredClone(db.connectRequests),
  paymentSettings: structuredClone(db.paymentSettings),
  subscriptions: structuredClone(db.subscriptions),
  platformInvoices: structuredClone(db.platformInvoices),
  aftercarePlans: structuredClone(db.aftercarePlans),
  careRecords: structuredClone(db.careRecords),
  plans: structuredClone(db.plans),
  auditLog: structuredClone(db.auditLog),
  flags: structuredClone(db.flags),
  webhooks: structuredClone(db.webhooks),
  tickets: structuredClone(db.tickets),
  incidents: structuredClone(db.incidents),
  recoverySteps: structuredClone(db.recoverySteps),
  dataRequests: structuredClone(db.dataRequests),
  retention: structuredClone(db.retention),
  accessReviews: structuredClone(db.accessReviews),
  invitations: structuredClone(db.invitations),
  artistProfiles: structuredClone(db.artistProfiles),
  leaves: structuredClone(db.leaves),
  authSessions: structuredClone(db.authSessions),
  roleGrants: structuredClone(db.roleGrants),
  messageTemplates: structuredClone(db.messageTemplates),
  mailDomains: structuredClone(db.mailDomains),
  deliveries: structuredClone(db.deliveries),
  studioPrefs: structuredClone(db.studioPrefs),
  integrations: structuredClone(db.integrations),
  apiKeys: structuredClone(db.apiKeys),
  hookEndpoints: structuredClone(db.hookEndpoints),
  automationRules: structuredClone(db.automationRules),
  executions: structuredClone(db.executions),
};

const stored = readMockEnvelope();
if (stored) {
  applyRecords(userSchema, db.users, stored.users);
  applyRecords(organizationSchema, db.organizations, stored.organizations);
  applyRecords(branchSchema, db.branches, stored.branches);
  applyRecords(membershipSchema, db.memberships, stored.memberships);
  applyRecords(serviceSchema, db.services, stored.services);
  applyRecords(clientSchema, db.clients, stored.clients);
  applyRecords(clientSegmentSchema, db.segments, stored.segments);
  applyRecords(bookingSchema, db.bookings, stored.bookings);
  applyRecords(waitlistEntrySchema, db.waitlist, stored.waitlist);
  applyRecords(studioProfileSchema, db.profiles, stored.profiles);
  applyRecords(eligibilityCellSchema, db.eligibility, stored.eligibility);
  applyRecords(embedSettingsSchema, db.embeds, stored.embeds);
  applyRecords(inquirySchema, db.inquiries, stored.inquiries);
  applyRecords(projectSchema, db.projects, stored.projects);
  applyRecords(formTemplateSchema, db.formTemplates, stored.formTemplates);
  applyRecords(issuedFormSchema, db.issuedForms, stored.issuedForms);
  applyRecords(sessionSchema, db.sessions, stored.sessions);
  applyRecords(taxProfileSchema, db.taxProfiles, stored.taxProfiles);
  applyRecords(quoteSchema, db.quotes, stored.quotes);
  applyRecords(invoiceSchema, db.invoices, stored.invoices);
  applyRecords(paymentSchema, db.payments, stored.payments);
  applyRecords(ledgerEntrySchema, db.ledger, stored.ledger);
  applyRecords(creditNoteSchema, db.creditNotes, stored.creditNotes);
  applyRecords(refundSchema, db.refunds, stored.refunds);
  applyRecords(statementLineSchema, db.statementLines, stored.statementLines);
  applyRecords(disputeSchema, db.disputes, stored.disputes);
  applyRecords(providerEventSchema, db.providerEvents, stored.providerEvents);
  applyRecords(expenseSchema, db.expenses, stored.expenses);
  applyRecords(commissionStatementSchema, db.commissionStatements, stored.commissionStatements);
  applyRecords(policySchema, db.policies, stored.policies);
  applyRecords(claimSchema, db.claims, stored.claims);
  applyRecords(dayCloseSchema, db.dayCloses, stored.dayCloses);
  applyRecords(stockItemSchema, db.stockItems, stored.stockItems);
  applyRecords(lotSchema, db.lots, stored.lots);
  applyRecords(movementSchema, db.movements, stored.movements);
  applyRecords(lotLinkSchema, db.lotLinks, stored.lotLinks);
  applyRecords(supplierSchema, db.suppliers, stored.suppliers);
  applyRecords(purchaseOrderSchema, db.purchaseOrders, stored.purchaseOrders);
  applyRecords(hygieneLogSchema, db.hygieneLogs, stored.hygieneLogs);
  applyRecords(giftCardSchema, db.giftCards, stored.giftCards);
  applyRecords(promoCreditSchema, db.promoCredits, stored.promoCredits);
  applyRecords(walletSchema, db.wallets, stored.wallets);
  applyRecords(loyaltyRuleSchema, db.loyaltyRules, stored.loyaltyRules);
  applyRecords(promotionSchema, db.promotions, stored.promotions);
  applyRecords(connectAccountSchema, db.connectAccounts, stored.connectAccounts);
  applyRecords(connectRequestSchema, db.connectRequests, stored.connectRequests);
  applyRecords(paymentSettingsSchema, db.paymentSettings, stored.paymentSettings);
  applyRecords(subscriptionSchema, db.subscriptions, stored.subscriptions);
  applyRecords(platformInvoiceSchema, db.platformInvoices, stored.platformInvoices);
  applyRecords(aftercarePlanSchema, db.aftercarePlans, stored.aftercarePlans);
  applyRecords(careRecordSchema, db.careRecords, stored.careRecords);
  applyRecords(planSchema, db.plans, stored.plans);
  applyRecords(auditEntrySchema, db.auditLog, stored.auditLog);
  applyRecords(flagSchema, db.flags, stored.flags);
  applyRecords(webhookSchema, db.webhooks, stored.webhooks);
  applyRecords(ticketSchema, db.tickets, stored.tickets);
  applyRecords(incidentSchema, db.incidents, stored.incidents);
  applyRecords(recoveryStepSchema, db.recoverySteps, stored.recoverySteps);
  applyRecords(dataRequestSchema, db.dataRequests, stored.dataRequests);
  applyRecords(retentionSchema, db.retention, stored.retention);
  applyRecords(accessReviewSchema, db.accessReviews, stored.accessReviews);
  applyRecords(invitationSchema, db.invitations, stored.invitations);
  applyRecords(artistProfileSchema, db.artistProfiles, stored.artistProfiles);
  applyRecords(leaveSchema, db.leaves, stored.leaves);
  applyRecords(authSessionSchema, db.authSessions, stored.authSessions);
  applyRecords(roleGrantSchema, db.roleGrants, stored.roleGrants);
  applyRecords(messageTemplateSchema, db.messageTemplates, stored.messageTemplates);
  applyRecords(mailDomainSchema, db.mailDomains, stored.mailDomains);
  applyRecords(deliverySchema, db.deliveries, stored.deliveries);
  applyRecords(studioPrefSchema, db.studioPrefs, stored.studioPrefs);
  applyRecords(integrationSchema, db.integrations, stored.integrations);
  applyRecords(apiKeySchema, db.apiKeys, stored.apiKeys);
  applyRecords(hookEndpointSchema, db.hookEndpoints, stored.hookEndpoints);
  applyRecords(automationRuleSchema, db.automationRules, stored.automationRules);
  applyRecords(executionSchema, db.executions, stored.executions);
}

installGrants(db.roleGrants);

export function saveMockRecords(auth?: { accounts: MockAccount[]; tokens: MockToken[] }) {
  const previous = readMockEnvelope();
  writeMockEnvelope({
    users: changedById(db.users, seedRecords.users),
    organizations: changedById(db.organizations, seedRecords.organizations),
    branches: changedById(db.branches, seedRecords.branches),
    memberships: changedById(db.memberships, seedRecords.memberships),
    services: changedById(db.services, seedRecords.services),
    clients: changedById(db.clients, seedRecords.clients),
    segments: changedById(db.segments, seedRecords.segments),
    bookings: changedById(db.bookings, seedRecords.bookings),
    waitlist: changedById(db.waitlist, seedRecords.waitlist),
    profiles: changedById(db.profiles, seedRecords.profiles),
    eligibility: changedById(db.eligibility, seedRecords.eligibility),
    embeds: changedById(db.embeds, seedRecords.embeds),
    inquiries: changedById(db.inquiries, seedRecords.inquiries),
    projects: changedById(db.projects, seedRecords.projects),
    formTemplates: changedById(db.formTemplates, seedRecords.formTemplates),
    issuedForms: changedById(db.issuedForms, seedRecords.issuedForms),
    sessions: changedById(db.sessions, seedRecords.sessions),
    taxProfiles: changedById(db.taxProfiles, seedRecords.taxProfiles),
    quotes: changedById(db.quotes, seedRecords.quotes),
    invoices: changedById(db.invoices, seedRecords.invoices),
    payments: changedById(db.payments, seedRecords.payments),
    ledger: changedById(db.ledger, seedRecords.ledger),
    creditNotes: changedById(db.creditNotes, seedRecords.creditNotes),
    refunds: changedById(db.refunds, seedRecords.refunds),
    statementLines: changedById(db.statementLines, seedRecords.statementLines),
    disputes: changedById(db.disputes, seedRecords.disputes),
    providerEvents: changedById(db.providerEvents, seedRecords.providerEvents),
    expenses: changedById(db.expenses, seedRecords.expenses),
    commissionStatements: changedById(db.commissionStatements, seedRecords.commissionStatements),
    policies: changedById(db.policies, seedRecords.policies),
    claims: changedById(db.claims, seedRecords.claims),
    dayCloses: changedById(db.dayCloses, seedRecords.dayCloses),
    stockItems: changedById(db.stockItems, seedRecords.stockItems),
    lots: changedById(db.lots, seedRecords.lots),
    movements: changedById(db.movements, seedRecords.movements),
    lotLinks: changedById(db.lotLinks, seedRecords.lotLinks),
    suppliers: changedById(db.suppliers, seedRecords.suppliers),
    purchaseOrders: changedById(db.purchaseOrders, seedRecords.purchaseOrders),
    hygieneLogs: changedById(db.hygieneLogs, seedRecords.hygieneLogs),
    giftCards: changedById(db.giftCards, seedRecords.giftCards),
    promoCredits: changedById(db.promoCredits, seedRecords.promoCredits),
    wallets: changedById(db.wallets, seedRecords.wallets),
    loyaltyRules: changedById(db.loyaltyRules, seedRecords.loyaltyRules),
    promotions: changedById(db.promotions, seedRecords.promotions),
    connectAccounts: changedById(db.connectAccounts, seedRecords.connectAccounts),
    connectRequests: changedById(db.connectRequests, seedRecords.connectRequests),
    paymentSettings: changedById(db.paymentSettings, seedRecords.paymentSettings),
    subscriptions: changedById(db.subscriptions, seedRecords.subscriptions),
    platformInvoices: changedById(db.platformInvoices, seedRecords.platformInvoices),
    aftercarePlans: changedById(db.aftercarePlans, seedRecords.aftercarePlans),
    careRecords: changedById(db.careRecords, seedRecords.careRecords),
    plans: changedById(db.plans, seedRecords.plans),
    auditLog: changedById(db.auditLog, seedRecords.auditLog),
    flags: changedById(db.flags, seedRecords.flags),
    webhooks: changedById(db.webhooks, seedRecords.webhooks),
    tickets: changedById(db.tickets, seedRecords.tickets),
    incidents: changedById(db.incidents, seedRecords.incidents),
    recoverySteps: changedById(db.recoverySteps, seedRecords.recoverySteps),
    dataRequests: changedById(db.dataRequests, seedRecords.dataRequests),
    retention: changedById(db.retention, seedRecords.retention),
    accessReviews: changedById(db.accessReviews, seedRecords.accessReviews),
    invitations: changedById(db.invitations, seedRecords.invitations),
    artistProfiles: changedById(db.artistProfiles, seedRecords.artistProfiles),
    leaves: changedById(db.leaves, seedRecords.leaves),
    authSessions: changedById(db.authSessions, seedRecords.authSessions),
    roleGrants: changedById(db.roleGrants, seedRecords.roleGrants),
    messageTemplates: changedById(db.messageTemplates, seedRecords.messageTemplates),
    mailDomains: changedById(db.mailDomains, seedRecords.mailDomains),
    deliveries: changedById(db.deliveries, seedRecords.deliveries),
    studioPrefs: changedById(db.studioPrefs, seedRecords.studioPrefs),
    integrations: changedById(db.integrations, seedRecords.integrations),
    apiKeys: changedById(db.apiKeys, seedRecords.apiKeys),
    hookEndpoints: changedById(db.hookEndpoints, seedRecords.hookEndpoints),
    automationRules: changedById(db.automationRules, seedRecords.automationRules),
    executions: changedById(db.executions, seedRecords.executions),
    accounts: auth?.accounts ?? previous?.accounts ?? [],
    tokens: auth?.tokens ?? previous?.tokens ?? [],
  });
}

const collections = {
  users: db.users,
  organizations: db.organizations,
  branches: db.branches,
  memberships: db.memberships,
  roles: db.roles,
  services: db.services,
  clients: db.clients,
  bookings: db.bookings,
  plans: db.plans,
} as const;

export type MockCollection = keyof typeof collections;

export function readCollection(name: MockCollection) {
  return collections[name];
}

export function readRecord(name: MockCollection, id: string) {
  return collections[name].find((record) => record.id === id) ?? null;
}
