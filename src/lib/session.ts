import type { RoleId } from "@/lib/constants/roles";
import { db } from "@/mocks/db";
import type { Branch, Organization, User } from "@/types";

export function organizationById(organizationId: string): Organization {
  const organization = db.organizations.find((item) => item.id === organizationId);
  if (!organization) {
    throw new Error("Unknown organization");
  }
  return organization;
}

export function userById(userId: string): User | undefined {
  return db.users.find((item) => item.id === userId);
}

export function branchesFor(organizationId: string, userId: string, role: RoleId): Branch[] {
  const branches = db.branches.filter((item) => item.organizationId === organizationId && item.status !== "disabled");
  const membership = db.memberships.find(
    (item) =>
      item.organizationId === organizationId && item.userId === userId && item.role === role,
  );
  if (!membership?.branchScope) {
    return branches;
  }
  return branches.filter((item) => item.id === membership.branchScope);
}

export function membershipStillValid(userId: string, organizationId: string, role?: RoleId) {
  return db.memberships.some(
    (item) => item.userId === userId && item.organizationId === organizationId && item.status === "active" && (!role || item.role === role),
  );
}

export function organizations(): Organization[] {
  return db.organizations;
}

export function roleContext(organizationId: string, role: RoleId, currentBranchId: string) {
  const membership = db.memberships.find(
    (item) => item.organizationId === organizationId && item.role === role && item.status === "active",
  );
  if (!membership) {
    return { userId: undefined, branchId: currentBranchId };
  }
  const branches = branchesFor(organizationId, membership.userId, role);
  const branchStillVisible = branches.some((item) => item.id === currentBranchId);
  return {
    userId: membership.userId,
    branchId: branchStillVisible ? currentBranchId : (branches[0]?.id ?? currentBranchId),
  };
}

export function ownerContext(organizationId: string) {
  const membership = db.memberships.find(
    (item) => item.organizationId === organizationId && item.role === "owner" && item.status === "active",
  );
  if (!membership) {
    throw new Error("Organization has no owner");
  }
  const branches = db.branches.filter((item) => item.organizationId === organizationId && item.status !== "disabled");
  return {
    userId: membership.userId,
    role: membership.role,
    branchId: membership.branchScope ?? branches[0]?.id ?? "",
  };
}
