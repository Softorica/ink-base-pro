import type { RoleId } from "@/lib/constants/roles";
import { baseGrants, bindGrantLookup, PERMISSIONS, type Permission } from "@/lib/permissions";

export const OWNER_LOCKED: readonly Permission[] = [
  "studio.dashboard",
  "studio.settings",
  "studio.identity",
  "studio.branches.manage",
  "studio.subscription",
];

type GrantRow = { organizationId: string; role: RoleId; permissions: Permission[] };

const rows: GrantRow[] = [];

bindGrantLookup((organizationId, role) => rows.find((item) => item.organizationId === organizationId && item.role === role)?.permissions);

export function installGrants(records: { organizationId: string; role: string; permissions: string[] }[]) {
  rows.splice(0, rows.length);
  for (const record of records) {
    if (!isStudioRole(record.role)) {
      continue;
    }
    rows.push({
      organizationId: record.organizationId,
      role: record.role,
      permissions: record.permissions.filter((item): item is Permission => (PERMISSIONS as readonly string[]).includes(item)),
    });
  }
}

export function isStudioRole(value: string): value is RoleId {
  return value === "owner" || value === "manager" || value === "receptionist" || value === "artist" || value === "finance";
}

export function lockOwner(permissions: Permission[]) {
  return [...new Set([...permissions, ...OWNER_LOCKED])];
}

export function currentGrants(organizationId: string, role: RoleId): Permission[] {
  const custom = rows.find((item) => item.organizationId === organizationId && item.role === role)?.permissions;
  return [...(custom ?? baseGrants(role))];
}
