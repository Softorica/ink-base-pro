import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { RoleId } from "@/lib/constants/roles";
import { isRoleId } from "@/lib/permissions";
import { freshExpiry, isSessionExpired } from "@/lib/session-expiry";
import { organizationById, ownerContext, roleContext } from "@/lib/session";

export type WorkspaceSelection = {
  userId: string;
  organizationId: string;
  branchId: string;
  role: RoleId;
};

type SessionState = WorkspaceSelection & {
  authenticated: boolean;
  expiresAt: string | null;
  setOrganization: (organizationId: string) => void;
  setBranch: (branchId: string) => void;
  setRole: (role: RoleId) => void;
  signIn: (userId: string) => void;
  selectWorkspace: (next: WorkspaceSelection) => void;
  signOut: () => void;
  expire: () => void;
};

const anonymous = {
  authenticated: false,
  userId: "",
  organizationId: "",
  branchId: "",
  role: "owner" as const,
  expiresAt: null,
};

const memoryStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

function knownOrganization(organizationId: string) {
  try {
    organizationById(organizationId);
    return true;
  } catch {
    return false;
  }
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      ...anonymous,
      setOrganization: (organizationId) => {
        if (!get().authenticated) {
          return;
        }
        const next = ownerContext(organizationId);
        const expiresAt = get().expiresAt;
        set({
          organizationId,
          userId: next.userId,
          role: next.role,
          branchId: next.branchId,
          expiresAt: expiresAt && !isSessionExpired(true, expiresAt) ? expiresAt : freshExpiry(),
        });
      },
      setBranch: (branchId) => {
        if (!get().authenticated) {
          return;
        }
        set({ branchId });
      },
      signIn: (userId) => {
        set({
          authenticated: true,
          userId,
          organizationId: "",
          branchId: "",
          role: "owner",
          expiresAt: freshExpiry(),
        });
      },
      selectWorkspace: (next) => {
        if (!isRoleId(next.role) || !next.userId || !next.branchId || !knownOrganization(next.organizationId)) {
          return;
        }
        set({
          authenticated: true,
          userId: next.userId,
          organizationId: next.organizationId,
          branchId: next.branchId,
          role: next.role,
          expiresAt: get().expiresAt && !isSessionExpired(true, get().expiresAt) ? get().expiresAt : freshExpiry(),
        });
      },
      signOut: () => set(anonymous),
      expire: () => {
        if (!get().authenticated) {
          return;
        }
        window.sessionStorage.setItem("inkbase-sign-out-reason", "expired");
        set({ expiresAt: new Date(0).toISOString() });
      },
      setRole: (role) => {
        const current = get();
        if (!current.authenticated) {
          return;
        }
        const next = roleContext(current.organizationId, role, current.branchId);
        const previous = current.role;
        set({
          role,
          branchId: next.branchId,
          ...(next.userId ? { userId: next.userId } : {}),
        });
        if (previous !== role) {
          void import("@/mocks/audit-log").then(({ recordAudit }) => {
            recordAudit({ tenantId: current.organizationId, action: "role-change", reason: "Role changed", before: previous, after: role });
          });
        }
      },
    }),
    {
      name: "inkbase-session",
      skipHydration: true,
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? memoryStorage : sessionStorage,
      ),
      partialize: (state) => ({
        authenticated: state.authenticated,
        userId: state.userId,
        organizationId: state.organizationId,
        branchId: state.branchId,
        role: state.role,
        expiresAt: state.expiresAt,
      }),
      merge: (persisted, current) => {
        const stored = persisted as Partial<SessionState> | undefined;
        if (stored?.authenticated !== true || !stored.userId || !stored.role || !isRoleId(stored.role)) {
          return { ...current, ...anonymous };
        }
        const organizationId = stored.organizationId && knownOrganization(stored.organizationId) ? stored.organizationId : "";
        return {
          ...current,
          authenticated: true,
          userId: stored.userId,
          organizationId,
          branchId: organizationId ? (stored.branchId ?? "") : "",
          role: stored.role,
          expiresAt: stored.expiresAt ?? freshExpiry(),
        };
      },
    },
  ),
);
