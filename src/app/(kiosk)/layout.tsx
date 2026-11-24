import { Suspense } from "react";

import { KioskShell } from "@/components/layout/kiosk-shell";
import { LoadingState } from "@/components/shared/loading-state";

export default function KioskLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <KioskShell>{children}</KioskShell>
    </Suspense>
  );
}
