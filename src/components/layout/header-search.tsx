"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";
import type { NavItem } from "@/lib/navigation";

export function HeaderSearch({ items }: { items: NavItem[] }) {
  const t = useTranslations("header");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return [];
    }
    return items.filter((item) => item.label.toLowerCase().includes(needle)).slice(0, 6);
  }, [items, query]);

  function go(href: string) {
    setQuery("");
    setOpen(false);
    router.push(href);
  }

  return (
    <div className="relative hidden min-w-0 flex-1 md:block md:max-w-md">
      <label className="sr-only" htmlFor="header-find">
        {t("findPage")}
      </label>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id="header-find"
        value={query}
        placeholder={t("findPage")}
        autoComplete="off"
        className="h-9 bg-background pl-9"
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && matches[0]) {
            event.preventDefault();
            go(matches[0].href);
          }
        }}
      />
      {open && query.trim() ? (
        <ul className="absolute z-30 mt-1 w-full rounded-md border border-border bg-popover p-1 text-sm shadow-md">
          {matches.length === 0 ? <li className="px-2 py-1.5 text-muted-foreground">{t("noMatches")}</li> : null}
          {matches.map((item) => (
            <li key={item.href}>
              <button
                type="button"
                className="flex w-full rounded-sm px-2 py-1.5 text-left hover:bg-accent"
                onMouseDown={(event) => {
                  event.preventDefault();
                  go(item.href);
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
