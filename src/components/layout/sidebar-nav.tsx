"use client";

import { useTranslations } from "next-intl";

import { FinanceGroup } from "@/components/layout/nav-group";
import { NavLink } from "@/components/layout/nav-link";
import { navItemActive, type NavItem } from "@/lib/navigation";

const SECTION: Record<string, "today" | "studio" | "money" | "insight" | "account" | "platform" | "portal"> = {
  "/dashboard": "today",
  "/calendar": "today",
  "/reception": "today",
  "/services": "studio",
  "/profile": "studio",
  "/portfolio": "studio",
  "/inquiries": "studio",
  "/clients": "studio",
  "/projects": "studio",
  "/artists": "studio",
  "/forms": "studio",
  "/invoices": "money",
  "/payments": "money",
  "/inventory": "money",
  "/reports": "insight",
  "/marketing": "insight",
  "/settings": "account",
  "/admin": "platform",
  "/portal/appointments": "portal",
  "/kiosk": "today",
};

export function SidebarNav({
  pathname,
  items,
  collapsed,
  label,
  className,
  onNavigate,
}: {
  pathname: string;
  items: NavItem[];
  collapsed: boolean;
  label: string;
  className?: string;
  onNavigate?: () => void;
}) {
  const t = useTranslations("nav.groups");
  const rows = labeledRows(items);
  return (
    <nav aria-label={label} className={`flex flex-col gap-0.5 px-3 py-3 ${className ?? ""}`}>
      {rows.map((row) => {
        if (row.kind === "finance") {
          return (
            <FinanceGroup
              key="finance"
              items={items.filter((entry) => entry.group === "finance")}
              pathname={pathname}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          );
        }
        if (row.kind === "skip") {
          return null;
        }
        return (
          <div key={row.item.href}>
            {!collapsed && row.section ? <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{t(row.section)}</p> : null}
            <NavLink item={row.item} active={navItemActive(pathname, row.item.href)} collapsed={collapsed} onNavigate={onNavigate} />
          </div>
        );
      })}
    </nav>
  );
}

function labeledRows(items: NavItem[]) {
  let previous = "";
  return items.map((item, index) => {
    if (item.group === "finance") {
      if (items.findIndex((entry) => entry.group === "finance") !== index) {
        return { kind: "skip" as const };
      }
      return { kind: "finance" as const };
    }
    const section = sectionFor(item.href);
    const show = Boolean(section && section !== previous);
    previous = section;
    return { kind: "item" as const, item, section: show ? section : "" };
  });
}

function sectionFor(href: string) {
  if (href.startsWith("/admin")) {
    return "platform" as const;
  }
  if (href.startsWith("/portal")) {
    return "portal" as const;
  }
  if (href.startsWith("/kiosk")) {
    return "today" as const;
  }
  return SECTION[href] ?? "";
}
