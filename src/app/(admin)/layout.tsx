import { Suspense } from "react";

import { PanelShell } from "@/components/layout/panel-shell";
import { LoadingState } from "@/components/shared/loading-state";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <PanelShell surface="admin">{children}</PanelShell>
    </Suspense>
  );
}
