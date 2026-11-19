import { KioskShell } from "@/components/layout/kiosk-shell";

export default function KioskLayout({ children }: { children: React.ReactNode }) {
  return <KioskShell>{children}</KioskShell>;
}
