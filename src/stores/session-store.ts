import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { RoleId } from "@/lib/constants/roles";
import { isRoleId } from "@/lib/permissions";
import { organizationById, ownerContext, roleContext } from "@/lib/session";

type SessionState = {
  userId: string;
  organizationId: string;
  branchId: string;
  role: RoleId;
  setOrganization: (organizationId: string) => void;
  setBranch: (branchId: string) => void;
  setRole: (role: RoleId) => void;
};

type StoredSession = Pick<SessionState, "userId" | "organizationId" | "branchId" | "role">;

const harbor = ownerContext("org_harbor");

const memoryStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      userId: harbor.userId,
      organizationId: "org_harbor",
      branchId: harbor.branchId,
      role: harbor.role,
      setOrganization: (organizationId) => {
        const next = ownerContext(organizationId);
        set({
          organizationId,
          userId: next.userId,
          role: next.role,
          branchId: next.branchId,
        });
      },
      setBranch: (branchId) => set({ branchId }),
      setRole: (role) => {
        const current = get();
        const next = roleContext(current.organizationId, role, current.branchId);
        set({
          role,
          branchId: next.branchId,
          ...(next.userId ? { userId: next.userId } : {}),
        });
      },
    }),
    {
      name: "inkbase-session",
      skipHydration: true,
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? memoryStorage : sessionStorage,
      ),
      partialize: (state): StoredSession => ({
        userId: state.userId,
        organizationId: state.organizationId,
        branchId: state.branchId,
        role: state.role,
      }),
      merge: (persisted, current) => {
        const stored = persisted as Partial<StoredSession> | undefined;
        if (!stored?.role || !isRoleId(stored.role) || !stored.userId || !stored.organizationId || !stored.branchId) {
          return current;
        }
        try {
          organizationById(stored.organizationId);
        } catch {
          return current;
        }
        return {
          ...current,
          userId: stored.userId,
          organizationId: stored.organizationId,
          branchId: stored.branchId ?? current.branchId,
          role: stored.role,
        };
      },
    },
  ),
);
