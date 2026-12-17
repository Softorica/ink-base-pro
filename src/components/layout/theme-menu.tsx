"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useThemeStore, type ThemeName } from "@/stores/theme-store";

export function ThemeMenu() {
  const t = useTranslations("header");
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="px-2 sm:px-3" aria-label={t(theme)}>
          <span className="hidden text-foreground sm:inline">{t(theme)}</span>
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
