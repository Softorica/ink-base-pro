"use client";

import { useSessionStore } from "@/stores/session-store";

export const SIGN_OUT_REASON_KEY = "inkbase-sign-out-reason";

export function useSignOut() {
  const signOut = useSessionStore((state) => state.signOut);

  return () => {
    window.sessionStorage.setItem(SIGN_OUT_REASON_KEY, "signed-out");
    signOut();
  };
}
