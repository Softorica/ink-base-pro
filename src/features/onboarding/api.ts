import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import {
  onboardingDraftSchema,
  type BranchInput,
  type IdentityInput,
  type InviteInput,
  type OnboardingDraft,
  type OnboardingStep,
  type OwnershipInput,
  type ProfileInput,
  type ServiceInput,
} from "@/schemas/onboarding";

const finishSchema = z.object({
  organizationId: z.string().min(1),
  branchId: z.string().min(1),
  role: z.literal("owner"),
  userId: z.string().min(1),
  planActive: z.boolean(),
});

const templateSchema = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string(),
  pricingMode: z.enum(["fixed", "hourly", "estimate", "free", "quote_only"]),
  durationMinutes: z.number().int(),
  priceMinor: z.number().int(),
  depositMinor: z.number().int(),
});

export type FinishResult = z.infer<typeof finishSchema>;

export function fetchDraft(userId: string) {
  return apiRequest<unknown>(`/onboarding/draft?userId=${encodeURIComponent(userId)}`).then((result) =>
    onboardingDraftSchema.parse(result.data),
  );
}

export function fetchTemplates() {
  return apiRequest<unknown>("/onboarding/templates").then((result) => z.array(templateSchema).parse(result.data));
}

type SectionValue = {
  ownership: OwnershipInput;
  identity: IdentityInput;
  branches: BranchInput[];
  service: ServiceInput;
  invites: InviteInput[];
  profile: ProfileInput;
  team: { reviewed: true };
  step: { reviewed: true };
};

export function saveSection<K extends keyof SectionValue>(
  userId: string,
  section: K,
  value: SectionValue[K],
  step: OnboardingStep,
) {
  return apiRequest<unknown>("/onboarding/draft", {
    method: "POST",
    body: { userId, section, value, step },
  }).then((result) => onboardingDraftSchema.parse(result.data));
}

export function postCheckout(userId: string, planId: string, billingEmail: string, action: "trial" | "checkout") {
  return apiRequest<unknown>("/onboarding/checkout", {
    method: "POST",
    body: { userId, planId, billingEmail, action },
  }).then((result) => onboardingDraftSchema.parse(result.data));
}

export function postWebhook(userId: string) {
  return apiRequest<unknown>("/onboarding/webhook", { method: "POST", body: { userId } }).then((result) =>
    onboardingDraftSchema.parse(result.data),
  );
}

export function postFinish(userId: string) {
  return apiRequest<unknown>("/onboarding/finish", { method: "POST", body: { userId } }).then((result) =>
    finishSchema.parse(result.data),
  );
}

export type { OnboardingDraft };
