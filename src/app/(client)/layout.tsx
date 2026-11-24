import { Suspense } from "react";

import { PanelShell } from "@/components/layout/panel-shell";
import { LoadingState } from "@/components/shared/loading-state";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <PanelShell surface="client">{children}</PanelShell>
    </Suspense>
  );
}
