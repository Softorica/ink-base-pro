"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ThemeMenu } from "@/components/layout/theme-menu";

export function AuthLayout({ children }: { children: ReactNode }) {
  const product = useTranslations("product");

  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="flex items-center justify-between px-4 py-4">
        <Link
          href="/"
          className="text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {product("name")}
        </Link>
        <ThemeMenu />
      </header>
      <main id="content" tabIndex={-1} className="flex flex-1 items-start justify-center px-4 pb-20 sm:items-center">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
