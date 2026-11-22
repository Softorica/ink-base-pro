import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { SessionGuard } from "@/components/layout/session-guard";
import { LoadingState } from "@/components/shared/loading-state";
import { LoginForm } from "@/features/auth/login-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("loginMetaTitle"), description: t("loginMetaDescription") };
}

export default function LoginPage() {
  return (
    <SessionGuard mode="guest">
      <Suspense fallback={<LoadingState />}>
        <LoginForm />
      </Suspense>
    </SessionGuard>
  );
}
