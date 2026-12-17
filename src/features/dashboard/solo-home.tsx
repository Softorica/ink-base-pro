import Link from "next/link";
import { useTranslations } from "next-intl";

const LINKS = [
  { href: "/dashboard", label: "today" },
  { href: "/inquiries", label: "requests" },
  { href: "/calendar", label: "calendar" },
  { href: "/clients", label: "clients" },
  { href: "/services", label: "services" },
  { href: "/payments", label: "payments" },
] as const;

export function SoloHome() {
  const t = useTranslations("dashboard");
  return (
    <nav aria-label={t("studioToday")} className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {LINKS.map((item) => (
        <Link key={item.href} href={item.href} className="rounded-lg border border-border bg-card px-3 py-3 text-sm font-medium shadow-sm">
          {t(`links.${item.label}`)}
        </Link>
      ))}
    </nav>
  );
}
