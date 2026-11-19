import { PanelShell } from "@/components/layout/panel-shell";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <PanelShell surface="studio">{children}</PanelShell>;
}
