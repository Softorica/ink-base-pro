import { PanelShell } from "@/components/layout/panel-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <PanelShell surface="admin">{children}</PanelShell>;
}
