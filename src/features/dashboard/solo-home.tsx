import Link from "next/link";

const LINKS = [
  { href: "/dashboard", label: "Today" },
  { href: "/inquiries", label: "Requests" },
  { href: "/calendar", label: "Calendar" },
  { href: "/clients", label: "Clients" },
  { href: "/services", label: "Services" },
  { href: "/payments", label: "Payments" },
] as const;

export function SoloHome() {
  return (
    <nav aria-label="Studio today" className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {LINKS.map((item) => (
        <Link key={item.href} href={item.href} className="rounded-lg border border-border bg-card px-3 py-3 text-sm font-medium shadow-sm">
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
