"use client";

import { ChevronDown, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLE_LABELS, type RoleId } from "@/lib/constants/roles";
import { branchesFor, organizationById, organizations, userById } from "@/lib/session";
import { useSessionStore } from "@/stores/session-store";
import { useThemeStore, type ThemeName } from "@/stores/theme-store";

type AppHeaderProps = {
  onMenu?: () => void;
  showMenu?: boolean;
};

export function AppHeader({ onMenu, showMenu = true }: AppHeaderProps) {
  const t = useTranslations("header");
  const organizationId = useSessionStore((state) => state.organizationId);
  const branchId = useSessionStore((state) => state.branchId);
  const userId = useSessionStore((state) => state.userId);
  const role = useSessionStore((state) => state.role);
  const setOrganization = useSessionStore((state) => state.setOrganization);
  const setBranch = useSessionStore((state) => state.setBranch);
  const organization = organizationById(organizationId);
  const branches = branchesFor(organizationId, userId, role);
  const branch = branches.find((item) => item.id === branchId) ?? branches[0];
  const user = userById(userId);

  return (
    <header className="sticky top-0 z-20 flex h-header items-center gap-2 border-b border-border bg-card px-4">
      {showMenu ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={t("openMenu")}
          onClick={onMenu}
        >
          <Menu />
        </Button>
      ) : null}
      <Switcher
        label={t("organization")}
        value={organization.displayName}
        options={organizations().map((item) => ({ id: item.id, label: item.displayName }))}
        onSelect={setOrganization}
      />
      {organization.ownerType === "business" && branches.length > 1 ? (
        <Switcher
          label={t("branch")}
          value={branch?.name ?? t("branch")}
          options={branches.map((item) => ({ id: item.id, label: item.name }))}
          onSelect={setBranch}
        />
      ) : null}
      <div className="ml-auto flex items-center gap-2">
        <ThemeMenu />
        <UserMenu email={user?.email ?? ""} role={role} onOrganization={setOrganization} />
      </div>
    </header>
  );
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
        <Button type="button" variant="outline" size="sm" className="max-w-44">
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

function ThemeMenu() {
  const t = useTranslations("header");
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          {t(theme)}
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("theme")}</DropdownMenuLabel>
        <ThemeChoice label={t("light")} value="light" onSelect={setTheme} />
        <ThemeChoice label={t("dark")} value="dark" onSelect={setTheme} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ThemeChoice({
  label,
  value,
  onSelect,
}: {
  label: string;
  value: ThemeName;
  onSelect: (theme: ThemeName) => void;
}) {
  return <DropdownMenuItem onSelect={() => onSelect(value)}>{label}</DropdownMenuItem>;
}

function UserMenu({
  email,
  role,
  onOrganization,
}: {
  email: string;
  role: RoleId;
  onOrganization: (organizationId: string) => void;
}) {
  const t = useTranslations("header");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="max-w-56">
          <span className="truncate">{email}</span>
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{ROLE_LABELS[role]}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("switchWorkspace")}</DropdownMenuLabel>
        {organizations().map((item) => (
          <DropdownMenuItem key={item.id} onSelect={() => onOrganization(item.id)}>
            {item.displayName}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => toast(t("signOutPending"))}
        >
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
