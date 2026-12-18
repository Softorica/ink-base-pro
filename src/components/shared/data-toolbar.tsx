import type { ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DataToolbar({
  label,
  query,
  onQuery,
  filters,
  actions,
}: {
  label: string;
  query: string;
  onQuery: (value: string) => void;
  filters?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-48 flex-1 space-y-1.5">
        <Label htmlFor="data-toolbar-search">{label}</Label>
        <Input id="data-toolbar-search" value={query} onChange={(event) => onQuery(event.target.value)} />
      </div>
      {filters}
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
