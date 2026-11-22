"use client";

import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { INVITE_ROLES, type InviteInput } from "@/schemas/onboarding";

const control =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export function InviteFields({
  value,
  errors,
  branches,
  onChange,
}: {
  value: InviteInput;
  errors: Partial<Record<string, string>>;
  branches: { id: string; name: string }[];
  onChange: (next: InviteInput) => void;
}) {
  const t = useTranslations("forms");

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <FormField id="invite-email" label={t("email")} error={errors.email}>
        <Input id="invite-email" type="email" autoComplete="email" value={value.email} aria-invalid={Boolean(errors.email)} onChange={(event) => onChange({ ...value, email: event.target.value })} />
      </FormField>
      <FormField id="invite-role" label={t("role")} error={errors.role}>
        <select id="invite-role" className={control} value={value.role} onChange={(event) => onChange({ ...value, role: event.target.value as InviteInput["role"] })}>
          {INVITE_ROLES.map((role) => (
            <option key={role} value={role}>{ROLE_LABELS[role]}</option>
          ))}
        </select>
      </FormField>
      <FormField id="invite-branch" label={t("branch")} error={errors.branchId}>
        <select id="invite-branch" className={control} value={value.branchId} onChange={(event) => onChange({ ...value, branchId: event.target.value })}>
          <option value="">{t("choose")}</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>{branch.name}</option>
          ))}
        </select>
      </FormField>
    </div>
  );
}
