import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { LoadingState } from "@/components/shared/loading-state";
import { TwoFactorForm } from "@/features/auth/two-factor-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("mfaMetaTitle"), description: t("mfaMetaDescription") };
}

export default function TwoFactorPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <TwoFactorForm />
    </Suspense>
  );
}
