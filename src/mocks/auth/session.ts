import { db } from "@/mocks/db";
import type { WorkspaceMembership } from "@/schemas/workspace";

export function membershipsFor(userId: string): WorkspaceMembership[] {
  return db.memberships.flatMap((membership) => {
    if (membership.userId !== userId) {
      return [];
    }
    const organization = db.organizations.find((item) => item.id === membership.organizationId);
    if (!organization) {
      return [];
    }
    const branches = db.branches.filter((item) => item.organizationId === organization.id && item.status !== "disabled");
    const scoped = membership.branchScope
      ? branches.filter((item) => item.id === membership.branchScope)
      : branches;
    const branch = scoped[0];
    if (!branch) {
      return [];
    }
    return [
      {
        id: membership.id,
        userId: membership.userId,
        organizationId: organization.id,
        organizationName: organization.displayName,
        ownerType: organization.ownerType,
        organizationStatus: organization.status,
        role: membership.role,
        branchScope: membership.branchScope,
        branchId: branch.id,
        branchName: branch.name,
        branches: scoped.map((item) => ({ id: item.id, name: item.name })),
        status: membership.status,
      },
    ];
  });
}
