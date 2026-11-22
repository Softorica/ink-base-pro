"use client";

import { useEffect, useState } from "react";

export function useCooldown() {
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (until <= Date.now()) {
      return;
    }
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [until]);

  return {
    seconds: until > now ? Math.ceil((until - now) / 1000) : 0,
    start(next: number) {
      const deadline = Date.now() + next * 1000;
      setUntil(deadline);
      setNow(Date.now());
    },
  };
}
