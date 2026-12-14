import { parseMoneyInput } from "@/lib/money-input";
import { findAccountById } from "@/mocks/auth/state";
import { db, saveMockRecords } from "@/mocks/db";
import { readDraft, writeDraft } from "@/mocks/onboarding/draft-store";
import { attachSubscription } from "@/mocks/subscription-store";
import { upsertProfile } from "@/mocks/profile-api";
import { issueInvitation } from "@/mocks/team-api";
import { failure, type MockResult } from "@/mocks/auth/result";
import { branchSchema, membershipSchema, organizationSchema, serviceSchema, userSchema } from "@/schemas/entities";
import type { OnboardingDraft } from "@/schemas/onboarding";

export function commitStudio(userId: string): MockResult {
  const draft = readDraft(userId);
  if (!draft.ownership || !draft.identity || draft.branches.length === 0 || !draft.service) {
    return failure("VALIDATION", "Finish the required setup steps first.", { step: ["required"] });
  }
  if (draft.organizationId) {
    return { data: workspace(draft) };
  }
  const organizationId = `org_${crypto.randomUUID()}`;
  db.organizations.push(
    organizationSchema.parse({
      id: organizationId,
      ownerType: draft.ownership.ownerType,
      legalName: draft.identity.legalName || draft.identity.displayName,
      displayName: draft.identity.displayName,
      status: "active",
      email: draft.identity.email,
      phone: draft.identity.phone,
      website: draft.identity.website,
      line1: draft.identity.line1,
      city: draft.identity.city,
      region: draft.identity.region,
      postalCode: draft.identity.postalCode,
      timezone: draft.identity.timezone,
      logoName: draft.identity.logoName,
      locale: "en",
    }),
  );
  for (const branch of draft.branches) {
    db.branches.push(
      branchSchema.parse({
        id: branch.id,
        organizationId,
        name: branch.name,
        timezone: branch.timezone,
        address: {
          line1: branch.line1,
          city: branch.city,
          region: branch.region,
          postalCode: branch.postalCode,
          country: "US",
        },
        hours: branch.hours,
        appointmentPolicy: branch.appointmentPolicy,
      }),
    );
  }
  const price = parseMoneyInput(draft.service.priceText || "0") ?? 0;
  const deposit = parseMoneyInput(draft.service.depositText || "0") ?? 0;
  db.services.push(
    serviceSchema.parse({
      id: `svc_${crypto.randomUUID()}`,
      organizationId,
      name: draft.service.name,
      durationMinutes: Number(draft.service.durationText),
      pricingMode: draft.service.pricingMode,
      price: { amountMinor: price, currency: "USD" },
      deposit: { amountMinor: deposit, currency: "USD" },
    }),
  );
  if (!db.users.some((user) => user.id === userId)) {
    const account = findAccountById(userId);
    db.users.push(
      userSchema.parse({
        id: userId,
        email: account?.email ?? draft.identity.email,
        passwordHash: "redacted",
        verifiedAt: account?.verifiedAt,
        mfaStatus: account?.mfaEnabled ? "enabled" : "disabled",
      }),
    );
  }
  db.memberships.push(
    membershipSchema.parse({
      id: `mem_${crypto.randomUUID()}`,
      userId,
      organizationId,
      role: "owner",
      branchScope: null,
      status: "active",
    }),
  );
  attachSubscription(userId, organizationId);
  for (const invite of draft.invites) {
    const role = invite.role === "manager" || invite.role === "receptionist" || invite.role === "artist" || invite.role === "finance" ? invite.role : "artist";
    issueInvitation(organizationId, userId, invite.email.toLowerCase(), role, invite.branchId, new Date(Date.now() + 7 * 86400000).toISOString().replace(/\.\d{3}Z$/, "Z"));
  }
  const saved = writeDraft({ ...draft, organizationId, step: "finish" });
  if (draft.profile) {
    upsertProfile(organizationId, draft.profile);
  }
  saveMockRecords();
  return { data: workspace(saved) };
}

function workspace(draft: OnboardingDraft) {
  return {
    organizationId: draft.organizationId,
    branchId: draft.branches[0]?.id ?? "",
    role: "owner" as const,
    userId: draft.userId,
    planActive: draft.plan?.active ?? false,
  };
}
