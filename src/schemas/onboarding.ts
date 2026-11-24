import { z } from "zod";

import { isUsStateCode } from "@/lib/constants/us-states";
import { isUsTimezone } from "@/lib/constants/us-timezones";
import { parseMoneyInput } from "@/lib/money-input";
import { hoursSchema } from "@/schemas/branch";
import { pricingModeSchema } from "@/schemas/common";

export const ONBOARDING_STEPS = [
  "ownership",
  "identity",
  "branch",
  "service",
  "team",
  "plan",
  "profile",
  "finish",
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailField = z.string().trim().min(1, "required").regex(emailPattern, "email");

export const ownershipSchema = z.object({
  ownerType: z.enum(["individual", "business"]),
  studioName: z.string().trim().min(2, "required").max(120, "required"),
});

export const identitySchema = z.object({
  displayName: z.string().trim().min(2, "required").max(120, "required"),
  legalName: z.string().trim().max(160),
  email: emailField,
  phone: z.string().trim().max(30),
  website: z.string().trim().max(200),
  line1: z.string().trim().min(1, "required"),
  city: z.string().trim().min(1, "required"),
  region: z.string().refine((value): boolean => isUsStateCode(value), "state"),
  postalCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "zip"),
  timezone: z.string().refine((value): boolean => isUsTimezone(value), "timezone"),
  logoName: z.string().max(120),
}).superRefine((value, context) => {
  if (value.phone && value.phone.replace(/\D/g, "").length < 7) {
    context.addIssue({ code: "custom", message: "phone", path: ["phone"] });
  }
  if (value.website && !/^https:\/\/\S+$/.test(value.website)) {
    context.addIssue({ code: "custom", message: "website", path: ["website"] });
  }
});

export const branchInputSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "required").max(80, "required"),
  line1: z.string().trim().min(1, "required"),
  city: z.string().trim().min(1, "required"),
  region: z.string().refine((value): boolean => isUsStateCode(value), "state"),
  postalCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "zip"),
  timezone: z.string().refine((value): boolean => isUsTimezone(value), "timezone"),
  appointmentPolicy: z.string().trim().min(1, "required").max(500, "required"),
  hours: hoursSchema,
});

export const serviceInputSchema = z
  .object({
    templateId: z.string(),
    name: z.string().trim().min(2, "required").max(120, "required"),
    pricingMode: pricingModeSchema,
    durationText: z.string().trim().min(1, "duration"),
    priceText: z.string().trim(),
    depositText: z.string().trim(),
  })
  .superRefine((value, context) => {
    const duration = Number(value.durationText);
    if (!Number.isInteger(duration) || duration <= 0) {
      context.addIssue({ code: "custom", message: "duration", path: ["durationText"] });
    }
    const price = parseMoneyInput(value.priceText || "0");
    const deposit = parseMoneyInput(value.depositText || "0");
    if (price === null) {
      context.addIssue({ code: "custom", message: "price", path: ["priceText"] });
    }
    if (deposit === null) {
      context.addIssue({ code: "custom", message: "deposit", path: ["depositText"] });
    }
    if (price === null || deposit === null) {
      return;
    }
    if (value.pricingMode === "free" && (price !== 0 || deposit !== 0)) {
      context.addIssue({ code: "custom", message: "free", path: ["depositText"] });
    }
    if (deposit > price) {
      context.addIssue({ code: "custom", message: "deposit", path: ["depositText"] });
    }
  });

export const INVITE_ROLES = ["manager", "receptionist", "artist", "finance"] as const;

export const inviteInputSchema = z.object({
  id: z.string().min(1),
  email: emailField,
  role: z.enum(INVITE_ROLES),
  branchId: z.string().min(1, "required"),
});

export const planChoiceSchema = z.object({
  planId: z.string().min(1, "required"),
  billingEmail: emailField,
  action: z.enum(["trial", "checkout"]),
});

export const imageMetaSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  previewUrl: z.string().min(1),
  alt: z.string().default(""),
});

export const portfolioItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(2, "required").max(120, "required"),
  category: z.string().trim().min(1, "required").max(80, "required"),
  gallery: z.string().trim().min(1).max(80).default("Main"),
  coverName: z.string().default(""),
  coverUrl: z.string().default(""),
  consent: z.boolean(),
});

function publicLink(value: string) {
  if (!value || !value.includes("://")) {
    return !/\s/.test(value);
  }
  return value.startsWith("https://");
}

export const profileInputSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug"),
  bio: z.string().trim().max(500),
  published: z.boolean(),
  title: z.string().trim().max(120).default(""),
  logo: imageMetaSchema.nullable().default(null),
  photos: z.array(imageMetaSchema).default([]),
  portfolio: z.array(portfolioItemSchema).default([]),
  instagram: z.string().trim().default("").refine(publicLink, "website"),
  website: z.string().trim().default("").refine((value) => value === "" || value.startsWith("https://"), "website"),
});

export const checkoutStateSchema = z.enum(["idle", "success", "failed", "pending"]);

export const onboardingDraftSchema = z.object({
  userId: z.string().min(1),
  step: z.enum(ONBOARDING_STEPS),
  ownership: ownershipSchema.nullable(),
  identity: identitySchema.nullable(),
  branches: z.array(branchInputSchema),
  service: serviceInputSchema.nullable(),
  invites: z.array(inviteInputSchema),
  teamReviewed: z.boolean(),
  plan: planChoiceSchema
    .extend({
      result: checkoutStateSchema,
      active: z.boolean(),
    })
    .nullable(),
  profile: profileInputSchema.nullable(),
  organizationId: z.string().nullable(),
});

export type OwnershipInput = z.infer<typeof ownershipSchema>;
export type IdentityInput = z.infer<typeof identitySchema>;
export type BranchInput = z.infer<typeof branchInputSchema>;
export type ServiceInput = z.infer<typeof serviceInputSchema>;
export type InviteInput = z.infer<typeof inviteInputSchema>;
export type ProfileInput = z.infer<typeof profileInputSchema>;

export function emptyProfile(slug = ""): ProfileInput {
  return {
    slug,
    bio: "",
    published: false,
    title: "",
    logo: null,
    photos: [],
    portfolio: [],
    instagram: "",
    website: "",
  };
}
export type OnboardingDraft = z.infer<typeof onboardingDraftSchema>;

export function isOnboardingStep(value: string): value is OnboardingStep {
  return ONBOARDING_STEPS.some((step) => step === value);
}

export function emptyDraft(userId: string): OnboardingDraft {
  return {
    userId,
    step: "ownership",
    ownership: null,
    identity: null,
    branches: [],
    service: null,
    invites: [],
    teamReviewed: false,
    plan: null,
    profile: null,
    organizationId: null,
  };
}
