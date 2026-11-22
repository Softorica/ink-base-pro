import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { SessionGuard } from "@/components/layout/session-guard";
import { LoadingState } from "@/components/shared/loading-state";
import { SignupForm } from "@/features/auth/signup-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("signupMetaTitle"), description: t("signupMetaDescription") };
}

export default function SignupPage() {
  return (
    <SessionGuard mode="guest">
      <Suspense fallback={<LoadingState />}>
        <SignupForm />
      </Suspense>
    </SessionGuard>
  );
}
