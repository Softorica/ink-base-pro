import { z } from "zod";

import { activateSubscription, recordCheckout, toDraftPlan } from "@/mocks/subscription-store";
import { db } from "@/mocks/db";
import { commitStudio } from "@/mocks/onboarding/commit";
import { readDraft, writeDraft } from "@/mocks/onboarding/draft-store";
import { presentDraft, slugTaken, upsertProfile } from "@/mocks/profile-api";
import { serviceTemplates } from "@/mocks/service-templates";
import { failure, invalid, type MockResult } from "@/mocks/auth/result";
import {
  branchInputSchema,
  identitySchema,
  inviteInputSchema,
  ownershipSchema,
  planChoiceSchema,
  profileInputSchema,
  serviceInputSchema,
  type OnboardingDraft,
  type OnboardingStep,
} from "@/schemas/onboarding";

const userSchema = z.object({ userId: z.string().min(1) });

export function handleOnboarding(path: string, method: string, body: unknown): MockResult {
  const url = new URL(path, "http://mock.local");
  if (method === "GET" && url.pathname === "/onboarding/draft") {
    const userId = url.searchParams.get("userId") ?? "";
    return userId ? { data: presentDraft(userId) } : failure("VALIDATION", "Missing user.", { userId: ["required"] });
  }
  if (method === "GET" && url.pathname === "/onboarding/templates") {
    return { data: serviceTemplates };
  }
  if (method !== "POST") {
    return failure("NOT_FOUND", "No mock resource matches this path.");
  }
  if (url.pathname === "/onboarding/draft") {
    return saveSection(body);
  }
  if (url.pathname === "/onboarding/checkout") {
    return checkout(body);
  }
  if (url.pathname === "/onboarding/webhook") {
    return webhook(body);
  }
  if (url.pathname === "/onboarding/finish") {
    const parsed = userSchema.safeParse(body);
    return parsed.success ? commitStudio(parsed.data.userId) : invalid(parsed.error);
  }
  return failure("NOT_FOUND", "No mock resource matches this path.");
}

const saveSchema = z.object({
  userId: z.string().min(1),
  section: z.enum(["ownership", "identity", "branches", "service", "invites", "profile", "team", "step"]),
  value: z.unknown(),
  step: z.custom<OnboardingStep>((value) => typeof value === "string"),
});

function saveSection(body: unknown): MockResult {
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const draft = readDraft(parsed.data.userId);
  const next = applySection(draft, parsed.data.section, parsed.data.value);
  if ("error" in next) {
    return next.error;
  }
  next.draft.step = parsed.data.step;
  return { data: writeDraft(next.draft) };
}

function applySection(
  draft: OnboardingDraft,
  section: z.infer<typeof saveSchema>["section"],
  value: unknown,
): { draft: OnboardingDraft } | { error: MockResult } {
  if (section === "ownership") {
    const ownership = ownershipSchema.safeParse(value);
    if (!ownership.success) {
      return { error: invalid(ownership.error) };
    }
    return { draft: { ...draft, ownership: ownership.data } };
  }
  if (section === "identity") {
    const identity = identitySchema.safeParse(value);
    return identity.success ? { draft: { ...draft, identity: identity.data } } : { error: invalid(identity.error) };
  }
  if (section === "branches") {
    const branches = z.array(branchInputSchema).safeParse(value);
    if (!branches.success) {
      return { error: invalid(branches.error) };
    }
    const names = new Set<string>();
    for (const branch of branches.data) {
      const key = branch.name.toLowerCase();
      if (names.has(key)) {
        return { error: failure("VALIDATION", "Branch names must be unique.", { name: ["unique"] }) };
      }
      names.add(key);
    }
    return { draft: { ...draft, branches: branches.data } };
  }
  if (section === "service") {
    const service = serviceInputSchema.safeParse(value);
    return service.success ? { draft: { ...draft, service: service.data } } : { error: invalid(service.error) };
  }
  if (section === "invites") {
    const invites = z.array(inviteInputSchema).safeParse(value);
    if (!invites.success) {
      return { error: invalid(invites.error) };
    }
    const emails = new Set<string>();
    for (const invite of invites.data) {
      const key = invite.email.toLowerCase();
      if (emails.has(key)) {
        return { error: failure("VALIDATION", "That invite is already pending.", { email: ["unique"] }) };
      }
      emails.add(key);
    }
    return { draft: { ...draft, invites: invites.data, teamReviewed: true } };
  }
  if (section === "team" || section === "step") {
    return { draft: section === "team" ? { ...draft, teamReviewed: true } : draft };
  }
  const profile = profileInputSchema.safeParse(value);
  if (!profile.success) {
    return { error: invalid(profile.error) };
  }
  if (slugTaken(profile.data.slug, draft.userId, draft.organizationId)) {
    return { error: failure("VALIDATION", "That public address is already used.", { slug: ["slug"] }) };
  }
  if (draft.organizationId) {
    upsertProfile(draft.organizationId, profile.data);
  }
  return { draft: { ...draft, profile: profile.data } };
}

function checkout(body: unknown): MockResult {
  const parsed = userSchema.and(planChoiceSchema).safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const draft = readDraft(parsed.data.userId);
  const plan = db.plans.find((item) => item.id === parsed.data.planId);
  if (!plan) {
    return failure("VALIDATION", "Choose a plan.", { planId: ["required"] });
  }
  if (draft.branches.length > plan.branches) {
    return failure("VALIDATION", "This plan does not cover every branch.", { planId: ["branchLimit"] });
  }
  if (draft.invites.length + 1 > plan.seats) {
    return failure("VALIDATION", "This plan does not cover every seat.", { planId: ["seats"] });
  }
  const row = recordCheckout({
    userId: parsed.data.userId,
    organizationId: draft.organizationId ?? "",
    planId: parsed.data.planId,
    billingEmail: parsed.data.billingEmail,
    action: parsed.data.action,
    mode: "choose",
  });
  const saved = writeDraft({ ...draft, step: "plan", plan: toDraftPlan(row) });
  return { data: saved };
}

function webhook(body: unknown): MockResult {
  const parsed = userSchema.safeParse(body);
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const draft = readDraft(parsed.data.userId);
  const row = activateSubscription(parsed.data.userId, draft.organizationId ?? "");
  if (!row) {
    return failure("WEBHOOK_REJECTED", "A verified event has not arrived for this checkout.");
  }
  const saved = writeDraft({ ...draft, plan: toDraftPlan(row) });
  return { data: saved };
}
