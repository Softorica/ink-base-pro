"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { PermissionDenied } from "@/components/shared/permission-denied";
import { LoadingState } from "@/components/shared/loading-state";
import type { RoleId } from "@/lib/constants/roles";
import { featureOn } from "@/lib/flags";
import { canOpen, findNavItem } from "@/lib/navigation";
import { membershipStillValid, organizationById } from "@/lib/session";
import { useSessionStore } from "@/stores/session-store";

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const ready = useSessionReady();
  const pathname = usePathname();
  const role = useSessionStore((state) => state.role);
  const organizationId = useSessionStore((state) => state.organizationId);
  const userId = useSessionStore((state) => state.userId);
  const signOut = useSessionStore((state) => state.signOut);
  const item = findNavItem(pathname);
  const organization = organizationById(organizationId);
  const loyaltyOff = pathname.startsWith("/loyalty") && !featureOn(organizationId, "loyalty");
  const scopedReport = pathname.startsWith("/reports") && (role === "artist" || role === "receptionist" || role === "manager");
  const denied = Boolean(ready && !scopedReport && ((item && !canOpen(role, item, organization.ownerType, organizationId)) || loyaltyOff));
  useMembershipGuard(ready, userId, organizationId, role, signOut);

  return (
    <>
      {ready ? null : <LoadingState />}
      {denied ? <PermissionDenied /> : null}
      <div className={ready && !denied ? undefined : "hidden"}>{children}</div>
    </>
  );
}

function useMembershipGuard(ready: boolean, userId: string, organizationId: string, role: RoleId, signOut: () => void) {
  const noted = useRef(false);
  useEffect(() => {
    const check = () => {
      if (!ready || !organizationId || !userId || noted.current || membershipStillValid(userId, organizationId, role)) {
        return;
      }
      noted.current = true;
      void import("@/mocks/audit-log").then(({ recordAudit }) => {
        recordAudit({ tenantId: organizationId, action: "membership-removed", reason: "Stale membership denied", before: userId, after: "signed-out" });
        signOut();
      });
    };
    check();
    const timer = window.setInterval(check, 1500);
    return () => window.clearInterval(timer);
  }, [ready, userId, organizationId, role, signOut]);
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
