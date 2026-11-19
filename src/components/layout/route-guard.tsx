"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { PermissionDenied } from "@/components/shared/permission-denied";
import { LoadingState } from "@/components/shared/loading-state";
import { canOpen, findNavItem } from "@/lib/navigation";
import { organizationById } from "@/lib/session";
import { useSessionStore } from "@/stores/session-store";

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const ready = useSessionReady();
  const pathname = usePathname();
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const item = findNavItem(pathname);
  const organization = organizationById(organizationId);
  const denied = Boolean(ready && item && !canOpen(role, item, organization.ownerType));

  return (
    <>
      {ready ? null : <LoadingState />}
      {denied ? <PermissionDenied /> : null}
      <div className={ready && !denied ? undefined : "hidden"}>{children}</div>
    </>
  );
}

function useSessionReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const finish = () => setReady(true);
    const unsubscribe = useSessionStore.persist.onFinishHydration(finish);
    if (useSessionStore.persist.hasHydrated()) {
      finish();
    } else {
      void useSessionStore.persist.rehydrate();
    }
    return unsubscribe;
  }, []);

  return ready;
}
