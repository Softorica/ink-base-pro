"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { ThemeMenu } from "@/components/layout/theme-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const linkClass =
  "rounded-lg px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function MarketingHeader() {
  const t = useTranslations("marketing");
  const product = useTranslations("product");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-header max-w-6xl items-center gap-2 px-4">
        <Link
          href="/"
          className="text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {product("name")}
        </Link>
        <nav aria-label={t("primaryNav")} className="ml-auto hidden items-center gap-1 md:flex">
          <NavLinks pathname={pathname} onNavigate={() => undefined} />
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ThemeMenu />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="md:hidden" aria-label={t("openMenu")}>
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-sidebar">
              <SheetHeader>
                <SheetTitle>{t("primaryNav")}</SheetTitle>
              </SheetHeader>
              <nav aria-label={t("primaryNav")} className="flex flex-col gap-2 px-4">
                <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} stacked />
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function NavLinks({
  pathname,
  onNavigate,
  stacked = false,
}: {
  pathname: string;
  onNavigate: () => void;
  stacked?: boolean;
}) {
  const t = useTranslations("marketing");
  const pricingClass =
    pathname === "/pricing" ? `${linkClass} bg-accent font-medium` : linkClass;

  return (
    <>
      <Link href="/pricing" aria-current={pathname === "/pricing" ? "page" : undefined} className={pricingClass} onClick={onNavigate}>
        {t("pricing")}
      </Link>
      <Button asChild variant="ghost" size="sm" className={stacked ? "justify-start" : undefined}>
        <Link href="/login" onClick={onNavigate}>
          {t("signIn")}
        </Link>
      </Button>
      <Button asChild size="sm" className={stacked ? "justify-start" : undefined}>
        <Link href="/signup" onClick={onNavigate}>
          {t("createStudio")}
        </Link>
      </Button>
    </>
  );
}
