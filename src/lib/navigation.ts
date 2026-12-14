import {
  Activity,
  BadgePercent,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Landmark,
  Plug,
  FileSpreadsheet,
  FileText,
  Flag,
  FolderKanban,
  Gift,
  Globe,
  HeartPulse,
  Images,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Megaphone,
  Package,
  Palette,
  Percent,
  PenLine,
  Receipt,
  PiggyBank,
  Scale,
  Shield,
  ScrollText,
  Search,
  Settings,
  Tags,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import type { RoleId } from "@/lib/constants/roles";
import { featureOn } from "@/lib/flags";
import { can, type Permission } from "@/lib/permissions";

export const SURFACES = ["studio", "admin", "client", "kiosk"] as const;

export type Surface = (typeof SURFACES)[number];

export const SURFACE_LABELS: Record<Surface, string> = {
  studio: "Studio",
  admin: "Super admin",
  client: "Client portal",
  kiosk: "Kiosk",
};

export const NO_SCREEN = "none";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  screenId: string;
  surface: Surface;
  plan?: string;
  hideForSolo?: boolean;
  group?: "finance";
};

export const NAV: Record<Surface, readonly NavItem[]> = {
  studio: [
    item("/dashboard", "Dashboard", LayoutDashboard, "studio.dashboard", "STU-01", "studio"),
    item("/calendar", "Calendar", Calendar, "studio.calendar", "STU-02", "studio"),
    item("/reception", "Reception", ClipboardList, "studio.reception", "STU-09", "studio"),
    item("/services", "Services", Tags, "studio.services", "CAT-01", "studio"),
    item("/profile", "Website", Globe, "studio.services", "WEB-01", "studio"),
    item("/portfolio", "Portfolio", Images, "studio.portfolio", "STU-11", "studio"),
    item("/inquiries", "Inquiries", Inbox, "studio.inquiries", "STU-06", "studio"),
    item("/clients", "Clients", Users, "studio.clients", "STU-04", "studio"),
    item("/projects", "Projects", FolderKanban, "studio.projects", "STU-07", "studio"),
    item("/artists", "Artists", Palette, "studio.artists", "SET-03", "studio", true),
    item("/forms", "Forms", FileText, "studio.forms", "STU-10", "studio"),
    item("/invoices", "Invoices", Receipt, "studio.invoices", "FIN-01", "studio"),
    item("/payments", "Payments", Wallet, "studio.payments", "FIN-03", "studio"),
    item("/inventory", "Inventory", Package, "studio.inventory", "FIN-08", "studio", true),
    item("/quotes", "Quotes", FileSpreadsheet, "studio.quotes", "CAT-02", "studio", false, "finance"),
    item("/tax", "Tax settings", Percent, "studio.taxes.configure", "FIN-04", "studio", false, "finance"),
    item("/reconciliation", "Refunds and reconciliation", Scale, "studio.reconciliation", "FIN-05", "studio", false, "finance"),
    item("/expenses", "Expenses", PiggyBank, "studio.expenses", "FIN-06", "studio", false, "finance"),
    item("/commissions", "Commissions", BadgePercent, "studio.commissions", "FIN-07", "studio", false, "finance"),
    item("/insurance", "Insurance", Shield, "studio.insurance", "FIN-09", "studio", false, "finance"),
    item("/day-close", "Day close", Lock, "studio.dayclose", NO_SCREEN, "studio", false, "finance"),
    item("/loyalty", "Loyalty", Gift, "studio.loyalty", "FIN-10", "studio", false, "finance"),
    item("/connect", "Stripe Connect", Plug, "studio.stripe.connect", "FIN-11", "studio", false, "finance"),
    item("/payment-settings", "Payment settings", Landmark, "studio.stripe.connect", "FIN-11", "studio", false, "finance"),
    item("/subscription", "Subscription", CreditCard, "studio.subscription", "FIN-12", "studio", false, "finance"),
    item("/reports", "Reports", BarChart3, "studio.reports", "RPT-01", "studio", true),
    item("/marketing", "Marketing", Megaphone, "studio.marketing", NO_SCREEN, "studio"),
    item("/settings", "Settings", Settings, "studio.settings", "SET-01", "studio"),
  ],
  admin: [
    item("/admin", "Overview", LayoutDashboard, "admin.overview", "ADM-01", "admin"),
    item("/admin/tenants", "Tenants", Building2, "admin.tenants", "ADM-01", "admin"),
    item("/admin/plans", "Plans", CreditCard, "admin.plans", "ADM-01", "admin"),
    item("/admin/subscriptions", "Subscriptions", Receipt, "admin.subscriptions", "ADM-01", "admin"),
    item("/admin/connect", "Connect requests", Wallet, "admin.connect", "ADM-02", "admin"),
    item("/admin/support", "Support", LifeBuoy, "admin.support", "ADM-01", "admin"),
    item("/admin/flags", "Feature flags", Flag, "admin.flags", "ADM-03", "admin"),
    item("/admin/audit", "Audit", ScrollText, "admin.audit", "ADM-01", "admin"),
    item("/admin/monitoring", "Monitoring", Activity, "admin.monitoring", "ADM-04", "admin"),
  ],
  client: [
    item("/portal/appointments", "My appointments", Calendar, "client.appointments", "CLI-01", "client"),
    item("/portal/projects", "Projects", FolderKanban, "client.projects", "CLI-01", "client"),
    item("/portal/forms", "Forms", FileText, "client.forms", "CLI-01", "client"),
    item("/portal/payments", "Payments", Wallet, "client.payments", "CLI-01", "client"),
    item("/portal/aftercare", "Aftercare", HeartPulse, "client.aftercare", "CLI-03", "client"),
    item("/portal/profile", "Profile", UserRound, "client.profile", "CLI-01", "client"),
  ],
  kiosk: [
    item("/kiosk", "Check-in", ClipboardCheck, "kiosk.use", "KIO-01", "kiosk"),
    item("/kiosk/search", "Search visit", Search, "kiosk.use", "KIO-01", "kiosk"),
    item("/kiosk/forms", "Forms", FileText, "kiosk.use", "KIO-01", "kiosk"),
    item("/kiosk/signature", "Signature", PenLine, "kiosk.use", "KIO-01", "kiosk"),
    item("/kiosk/done", "Done", CheckCircle2, "kiosk.use", "KIO-01", "kiosk"),
  ],
};

const ALL_ITEMS = SURFACES.flatMap((surface) => NAV[surface]);

export function findNavItem(pathname: string): NavItem | undefined {
  return ALL_ITEMS.filter((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`)).sort(
    (left, right) => right.href.length - left.href.length,
  )[0];
}

const WEBSITE_ROUTES = ["/profile", "/portfolio", "/embed"] as const;

export function navItemActive(pathname: string, href: string) {
  if (pathname === href) {
    return true;
  }
  return href === "/profile" && WEBSITE_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function visibleNav(
  surface: Surface,
  role: RoleId,
  ownerType: "individual" | "business",
  organizationId = "",
): NavItem[] {
  const items = NAV[surface].filter((entry) => canOpen(role, entry, ownerType, organizationId));
  const visible = organizationId && !featureOn(organizationId, "loyalty")
    ? items.filter((entry) => entry.href !== "/loyalty")
    : items;
  if (visible.some((entry) => entry.href === "/profile")) {
    return visible.filter((entry) => entry.href !== "/portfolio");
  }
  return visible;
}

export function canOpen(
  role: RoleId,
  entry: NavItem,
  ownerType: "individual" | "business",
  organizationId = "",
): boolean {
  if (entry.hideForSolo && ownerType === "individual") {
    return false;
  }
  return can(role, entry.permission, organizationId);
}

function item(
  href: string,
  label: string,
  icon: LucideIcon,
  permission: Permission,
  screenId: string,
  surface: Surface,
  hideForSolo?: boolean,
  group?: "finance",
): NavItem {
  return { href, label, icon, permission, screenId, surface, hideForSolo, group };
}
