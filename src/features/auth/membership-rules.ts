import { homeFor } from "@/lib/home";
import { safeNext } from "@/features/auth/safe-next";
import type { WorkspaceMembership } from "@/schemas/workspace";
import type { WorkspaceSelection } from "@/stores/session-store";

export function selectionOf(membership: WorkspaceMembership, branchId = membership.branchId): WorkspaceSelection {
  return {
    userId: membership.userId,
    organizationId: membership.organizationId,
    branchId,
    role: membership.role,
  };
}

export function isUsableMembership(membership: WorkspaceMembership) {
  return membership.status === "active" && membership.organizationStatus === "active";
}

export function routeAfterIdentity(
  memberships: WorkspaceMembership[],
  next: string | null,
  select: (membership: WorkspaceMembership) => void,
  push: (href: string) => void,
) {
  const usable = memberships.filter(isUsableMembership);
  if (usable.length === 1 && memberships.length === 1) {
    const only = usable[0];
    if (only) {
      select(only);
      push(next ? safeNext(next) : homeFor(only.role));
      return;
    }
  }
  if (usable.length === 0 && memberships.length === 0) {
    push("/onboarding");
    return;
  }
  const query = next ? `?next=${encodeURIComponent(safeNext(next))}` : "";
  push(`/workspaces${query}`);
}
