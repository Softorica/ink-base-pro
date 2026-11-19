import { PanelShell } from "@/components/layout/panel-shell";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <PanelShell surface="client">{children}</PanelShell>;
}
