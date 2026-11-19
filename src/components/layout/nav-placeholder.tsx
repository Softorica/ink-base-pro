"use client";

import { usePathname } from "next/navigation";

import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { findNavItem, SURFACE_LABELS } from "@/lib/navigation";

export default function NavPlaceholder() {
  const item = findNavItem(usePathname());
  if (!item) {
    return null;
  }

  return (
    <PlaceholderPage
      title={item.label}
      moduleName={SURFACE_LABELS[item.surface]}
      screenId={item.screenId}
    />
  );
}
