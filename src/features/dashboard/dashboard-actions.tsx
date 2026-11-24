"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { RoleId } from "@/lib/constants/roles";
import { can } from "@/lib/permissions";

const ACTIONS = [
  { href: "/calendar", label: "newBooking", permission: "studio.calendar" },
  { href: "/clients", label: "newClient", permission: "studio.clients" },
  { href: "/inquiries", label: "viewQueue", permission: "studio.inquiries" },
] as const;

export function DashboardActions({ role }: { role: RoleId }) {
  const t = useTranslations("dashboard");
  const visible = ACTIONS.filter((action) => can(role, action.permission));
  if (visible.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {visible.map((action) => (
        <Button key={action.href} variant="outline" asChild>
          <Link href={action.href}>{t(action.label)}</Link>
        </Button>
      ))}
    </div>
  );
}
