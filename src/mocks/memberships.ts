import type { Membership } from "@/schemas/entities";

export const memberships = [
  {
    id: "mem_maya",
    userId: "usr_maya",
    organizationId: "org_northline",
    role: "owner",
    branchScope: "br_northline",
    status: "active",
  },
  {
    id: "mem_jordan",
    userId: "usr_jordan",
    organizationId: "org_harbor",
    role: "owner",
    branchScope: null,
    status: "active",
  },
  {
    id: "mem_sam",
    userId: "usr_sam",
    organizationId: "org_harbor",
    role: "manager",
    branchScope: null,
    status: "active",
  },
  {
    id: "mem_riley",
    userId: "usr_riley",
    organizationId: "org_harbor",
    role: "receptionist",
    branchScope: "br_capitol",
    status: "active",
  },
  {
    id: "mem_avery",
    userId: "usr_avery",
    organizationId: "org_harbor",
    role: "artist",
    branchScope: "br_ballard",
    status: "active",
  },
  {
    id: "mem_quinn",
    userId: "usr_quinn",
    organizationId: "org_harbor",
    role: "finance",
    branchScope: null,
    status: "active",
  },
] as const satisfies readonly Membership[];
