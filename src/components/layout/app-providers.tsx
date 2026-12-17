"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useEffect, useState } from "react";

import { prepareMockAuth } from "@/lib/api/client";
import { useSessionStore } from "@/stores/session-store";
import { useThemeStore } from "@/stores/theme-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, staleTime: 30_000 },
        },
      }),
  );
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    prepareMockAuth();
    void useSessionStore.persist.rehydrate();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <ContentAnchor />
      </Suspense>
      <SkipLink />
      {children}
    </QueryClientProvider>
  );
}

function ContentAnchor() {
  const pathname = usePathname();

  useEffect(() => {
    const mark = () => {
      const main = document.querySelector("main");
      if (!(main instanceof HTMLElement)) return;
      main.id = "content";
      if (!main.hasAttribute("tabindex")) main.tabIndex = -1;
    };
    mark();
    const observer = new MutationObserver(mark);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}

function SkipLink() {
  const t = useTranslations("product");
  return (
    <a
      href="#content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      onClick={(event) => {
        const target = document.getElementById("content");
        if (!target) return;
        event.preventDefault();
        target.focus();
      }}
    >
      {t("skip")}
    </a>
  );
}
