"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { StudioArt } from "@/components/illustrations/studio-art";
import { RouteGuard } from "@/components/layout/route-guard";
import { SessionGuard } from "@/components/layout/session-guard";
import { Button } from "@/components/ui/button";
import { useKioskStore } from "@/features/kiosk/kiosk-store";
import { useSessionStore } from "@/stores/session-store";

const IDLE_MS = 60_000;
const TTL_MS = 5 * 60_000;
const WARN_MS = 15_000;

export function KioskShell({ children }: { children: React.ReactNode }) {
  return (
    <SessionGuard mode="app">
      <KioskFrame>{children}</KioskFrame>
    </SessionGuard>
  );
}

function kioskStep(pathname: string) {
  if (pathname.startsWith("/kiosk/done")) {
    return 2;
  }
  if (pathname.startsWith("/kiosk/forms") || pathname.startsWith("/kiosk/signature")) {
    return 1;
  }
  return 0;
}

function KioskFrame({ children }: { children: React.ReactNode }) {
  const t = useTranslations("kiosk");
  const router = useRouter();
  const pathname = usePathname();
  const resetTick = useKioskStore((state) => state.resetTick);
  const organizationId = useSessionStore((state) => state.organizationId);
  const reset = useKioskStore((state) => state.reset);
  const [offline, setOffline] = useState(() => typeof navigator !== "undefined" && !navigator.onLine);
  const [left, setLeft] = useState(IDLE_MS);

  useEffect(() => {
    const mark = () => useKioskStore.getState().touch();
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener("pointerdown", mark);
    window.addEventListener("keydown", mark);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    const timer = window.setInterval(() => {
      const state = useKioskStore.getState();
      const now = Date.now();
      const remaining = Math.min(IDLE_MS - (now - state.lastActive), TTL_MS - (now - state.startedAt));
      setLeft(remaining);
      if (remaining <= 0) {
        state.reset();
        router.replace("/kiosk");
      }
    }, 1000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pointerdown", mark);
      window.removeEventListener("keydown", mark);
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, [router]);

  return (
    <div className="min-h-full bg-background">
      <header className="flex items-center justify-between gap-4 px-6 py-6">
        <p id="kiosk-countdown" className="relative grid size-28 place-items-center text-center text-sm font-medium">
          <span aria-hidden="true" className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(#007d88 ${Math.max(0, Math.min(100, (left / IDLE_MS) * 100))}%, var(--muted) 0)` }} />
          <span className="relative m-2 grid size-24 place-items-center rounded-full bg-background px-2">{left <= WARN_MS ? t("resetting", { seconds: Math.max(0, Math.ceil(left / 1000)) }) : ""}</span>
        </p>
        <ol aria-hidden="true" className="flex gap-2">
          {[0, 1, 2].map((step) => (
            <li key={step} className={kioskStep(pathname) === step ? "size-3 rounded-full bg-primary" : "size-3 rounded-full bg-muted"} />
          ))}
        </ol>
        <Button type="button" variant="outline" className="h-16 px-8 text-xl" onClick={() => { reset(); router.push("/reception"); }}>{t("exit")}</Button>
      </header>
      {offline ? (
        <div id="kiosk-offline" role="alert" className="mx-4 flex items-center gap-3 rounded-md border border-border bg-card px-4 py-3">
          <StudioArt name="offline" />
          <p className="text-lg">{t("offline")}</p>
        </div>
      ) : null}
      <main className="px-6 py-8 text-lg">
        {organizationId ? <RouteGuard key={resetTick}>{children}</RouteGuard> : <div key={resetTick}>{children}</div>}
      </main>
    </div>
  );
}
