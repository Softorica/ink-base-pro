"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { safeNext } from "@/features/auth/safe-next";
import { SIGN_OUT_REASON_KEY } from "@/features/auth/use-sign-out";
import { homeFor } from "@/lib/home";
import { isSessionExpired } from "@/lib/session-expiry";
import { useSessionStore } from "@/stores/session-store";

export type GuardMode = "app" | "guest" | "chooser" | "setup";

type Arrival = "pending" | "signed-in" | "signed-out";

export function SessionGuard({ mode, children }: { mode: GuardMode; children: ReactNode }) {
  const ready = useSessionReady();
  const router = useRouter();
  const pathname = usePathname();
  const authenticated = useSessionStore((state) => state.authenticated);
  const expiresAt = useSessionStore((state) => state.expiresAt);
  const organizationId = useSessionStore((state) => state.organizationId);
  const role = useSessionStore((state) => state.role);
  const signOut = useSessionStore((state) => state.signOut);
  const [arrival, setArrival] = useState<Arrival>("pending");
  const [historyTick, setHistoryTick] = useState(0);
  const redirected = useRef(false);
  const expired = isSessionExpired(authenticated, expiresAt);
  if (ready && arrival === "pending") {
    setArrival(authenticated && !expired ? "signed-in" : "signed-out");
  }
  const blocked =
    !ready ||
    arrival === "pending" ||
    expired ||
    (mode === "guest" && arrival === "signed-in" && authenticated) ||
    (mode !== "guest" && !authenticated) ||
    (mode === "app" && !organizationId);

  useEffect(() => {
    const onPop = () => {
      redirected.current = false;
      setHistoryTick((value) => value + 1);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!ready || redirected.current) {
      return;
    }
    const path = `${pathname}${window.location.search}`;
    if (isSessionExpired(authenticated, expiresAt)) {
      redirected.current = true;
      const next = mode === "guest" ? new URLSearchParams(window.location.search).get("next") ?? pathname : path;
      window.sessionStorage.removeItem(SIGN_OUT_REASON_KEY);
      signOut();
      router.replace(`/login?next=${encodeURIComponent(safeNext(next))}&reason=expired`);
      return;
    }
    if (arrival === "pending") {
      return;
    }
    if (mode === "guest") {
      if (arrival === "signed-in" && authenticated) {
        redirected.current = true;
        router.replace(organizationId ? homeFor(role) : "/workspaces");
      }
      return;
    }
    if (!authenticated) {
      redirected.current = true;
      const reason = window.sessionStorage.getItem(SIGN_OUT_REASON_KEY);
      window.sessionStorage.removeItem(SIGN_OUT_REASON_KEY);
      const next = encodeURIComponent(safeNext(path));
      const href =
        reason === "signed-out"
          ? "/login?reason=signed-out"
          : reason === "expired"
            ? `/login?next=${next}&reason=expired`
            : `/login?next=${next}`;
      router.replace(href);
      return;
    }
    if (mode === "app" && !organizationId) {
      redirected.current = true;
      router.replace(`/workspaces?next=${encodeURIComponent(safeNext(path))}`);
    }
  }, [arrival, authenticated, expiresAt, historyTick, mode, organizationId, pathname, ready, role, router, signOut]);

  return (
    <>
      {blocked ? <LoadingState /> : null}
      <div hidden={blocked}>{children}</div>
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
