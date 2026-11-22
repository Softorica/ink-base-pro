"use client";

import { BranchStep } from "@/features/onboarding/branch-step";
import { FinishStep } from "@/features/onboarding/finish-step";
import { IdentityStep } from "@/features/onboarding/identity-step";
import { OnboardingShell } from "@/features/onboarding/onboarding-shell";
import { OwnershipStep } from "@/features/onboarding/ownership-step";
import { PlanStep } from "@/features/onboarding/plan-step";
import { ProfileStep } from "@/features/onboarding/profile-step";
import { ServiceStep } from "@/features/onboarding/service-step";
import { TeamStep } from "@/features/onboarding/team-step";
import type { OnboardingStep } from "@/schemas/onboarding";

export function OnboardingWizard({ step }: { step: OnboardingStep }) {
  return (
    <OnboardingShell step={step}>
      {step === "ownership" ? <OwnershipStep /> : null}
      {step === "identity" ? <IdentityStep /> : null}
      {step === "branch" ? <BranchStep /> : null}
      {step === "service" ? <ServiceStep /> : null}
      {step === "team" ? <TeamStep /> : null}
      {step === "plan" ? <PlanStep /> : null}
      {step === "profile" ? <ProfileStep /> : null}
      {step === "finish" ? <FinishStep /> : null}
    </OnboardingShell>
  );
}
