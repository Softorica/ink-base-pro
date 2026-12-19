"use client";

import { ChevronDown, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { HeaderSearch } from "@/components/layout/header-search";
import { ThemeMenu } from "@/components/layout/theme-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isUsableMembership, selectionOf } from "@/features/auth/membership-rules";
import { useMemberships } from "@/features/auth/use-memberships";
import { useSignOut } from "@/features/auth/use-sign-out";
import { ROLE_LABELS, type RoleId } from "@/lib/constants/roles";
import { homeFor } from "@/lib/home";
import { canOpen, findNavItem, type NavItem } from "@/lib/navigation";
import { organizationById, userById } from "@/lib/session";
import type { WorkspaceMembership } from "@/schemas/workspace";
import { useSessionStore } from "@/stores/session-store";

type AppHeaderProps = {
  onMenu?: () => void;
  showMenu?: boolean;
  items?: NavItem[];
};

export function AppHeader({ onMenu, showMenu = true, items = [] }: AppHeaderProps) {
  const t = useTranslations("header");
  const pathname = usePathname();
  const router = useRouter();
  const organizationId = useSessionStore((state) => state.organizationId);
  const branchId = useSessionStore((state) => state.branchId);
  const userId = useSessionStore((state) => state.userId);
  const role = useSessionStore((state) => state.role);
  const selectWorkspace = useSessionStore((state) => state.selectWorkspace);
  const memberships = useMemberships(userId);
  const organization = organizationById(organizationId);
  const user = userById(userId);
  const usable = (memberships.data ?? []).filter(isUsableMembership);
  const current = usable.find((item) => item.organizationId === organizationId && item.role === role) ?? usable[0];
  const branches = current?.organizationId === organizationId ? current.branches : [];
  const branch = branches.find((item) => item.id === branchId) ?? branches[0];

  function apply(membership: WorkspaceMembership, nextBranchId = membership.branchId) {
    selectWorkspace(selectionOf(membership, nextBranchId));
    const item = findNavItem(pathname);
    if (item && !canOpen(membership.role, item, membership.ownerType)) {
      router.push(homeFor(membership.role));
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-header min-w-0 items-center gap-1 border-b border-border bg-background px-2 sm:gap-2 sm:px-4">
      {showMenu ? (
        <Button type="button" variant="ghost" size="icon" className="md:hidden" aria-label={t("openMenu")} onClick={onMenu}>
          <Menu />
        </Button>
      ) : null}
      <Switcher
        label={t("organization")}
        value={organization.displayName}
        options={usable.map((item) => ({
          id: item.id,
          label: optionLabel(item, usable),
        }))}
        onSelect={(id) => {
          const membership = usable.find((item) => item.id === id);
          if (membership) {
            apply(membership);
          }
        }}
      />
      {branches.length > 1 ? (
        <Switcher
          label={t("branch")}
          value={branch?.name ?? t("branch")}
          options={branches.map((item) => ({ id: item.id, label: item.name }))}
          onSelect={(id) => {
            if (current) {
              apply(current, id);
            }
          }}
        />
      ) : branch ? (
        <p className="min-w-0 max-w-16 shrink truncate text-sm sm:max-w-36">
          <span className="sr-only">{t("branch")}</span>
          {branch.name}
        </p>
      ) : null}
      <Breadcrumb />
      <HeaderSearch items={items} />
      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <ThemeMenu />
        <UserMenu email={user?.email ?? ""} role={role} pathname={pathname} />
      </div>
    </header>
  );
}

function Breadcrumb() {
  const t = useTranslations("header");
  const pathname = usePathname();
  const item = findNavItem(pathname);
  if (!item) {
    return null;
  }
  return (
    <nav aria-label={t("breadcrumb")} className="hidden min-w-0 items-center gap-1 text-sm text-muted-foreground lg:flex">
      {item.href === "/dashboard" ? <span className="truncate">{item.label}</span> : <Link href="/dashboard" aria-label={t("breadcrumb")} className="truncate text-primary">Dashboard</Link>}
      {item.href === "/dashboard" ? null : <span aria-hidden="true">/</span>}
      {item.href === "/dashboard" ? null : <span className="truncate text-foreground">{item.label}</span>}
    </nav>
  );
}

function displayName(email: string) {
  const local = email.split("@")[0] ?? email;
  const word = local.split(".")[0] ?? local;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function optionLabel(membership: WorkspaceMembership, all: WorkspaceMembership[]) {
  const shared = all.filter((item) => item.organizationId === membership.organizationId).length > 1;
  return shared ? `${membership.organizationName} · ${ROLE_LABELS[membership.role]}` : membership.organizationName;
}

function Switcher({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onSelect: (id: string) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="min-w-0 max-w-36 shrink px-2 sm:max-w-56 sm:px-3">
          <span className="sr-only">{label}</span>
          <span className="truncate">{value}</span>
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        {options.map((option) => (
          <DropdownMenuItem key={option.id} onSelect={() => onSelect(option.id)}>
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenu({ email, role, pathname }: { email: string; role: RoleId; pathname: string }) {
  const t = useTranslations("header");
  const router = useRouter();
  const signOut = useSignOut();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="px-2 sm:max-w-56 sm:px-3">
          <Avatar size="sm">
            <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">{displayName(email).slice(0, 1)}</AvatarFallback>
          </Avatar>
          <span className="sr-only">{email}</span>
          <span className="hidden min-w-0 truncate text-sm sm:inline">
            {`${displayName(email)} · ${ROLE_LABELS[role]}`}
          </span>
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{ROLE_LABELS[role]}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => router.push(`/workspaces?next=${encodeURIComponent(pathname)}`)}
        >
          {t("switchWorkspace")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push("/account/security")}>{t("security")}</DropdownMenuItem>
        <DropdownMenuItem onSelect={signOut}>{t("signOut")}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
