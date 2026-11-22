import { Suspense, type ReactNode } from "react";

import { SessionGuard } from "@/components/layout/session-guard";
import { LoadingState } from "@/components/shared/loading-state";

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <SessionGuard mode="setup">{children}</SessionGuard>
    </Suspense>
  );
}
