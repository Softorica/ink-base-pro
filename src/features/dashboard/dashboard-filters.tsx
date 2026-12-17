"use client";

import { useTranslations } from "next-intl";

import { Label } from "@/components/ui/label";
import { useSessionStore } from "@/stores/session-store";

export function DashboardFilters({
  date,
  dateError,
  branches,
  onDate,
}: {
  date: string;
  dateError: string | null;
  branches: { id: string; name: string }[];
  onDate: (value: string) => void;
}) {
  const t = useTranslations("dashboard");
  const branchId = useSessionStore((state) => state.branchId);
  const setBranch = useSessionStore((state) => state.setBranch);

  return (
    <div className="flex flex-wrap items-end gap-3">
      {branches.length > 1 ? (
        <div className="space-y-1.5">
          <Label htmlFor="dashboard-branch" className="text-xs tracking-wide uppercase">{t("branch")}</Label>
          <select
            id="dashboard-branch"
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            value={branchId}
            onChange={(event) => setBranch(event.target.value)}
          >
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="space-y-1.5">
        <Label htmlFor="dashboard-date" className="text-xs tracking-wide uppercase">{t("date")}</Label>
        <input
          id="dashboard-date"
          type="date"
          className="h-9 rounded-md border border-input bg-background px-2 text-sm"
          value={date}
          aria-invalid={Boolean(dateError)}
          onChange={(event) => onDate(event.target.value)}
        />
        {dateError ? <p className="text-sm text-destructive">{dateError}</p> : null}
      </div>
    </div>
  );
}
