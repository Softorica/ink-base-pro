export const ROLE_IDS = [
  "owner",
  "manager",
  "receptionist",
  "artist",
  "finance",
  "client",
  "platform_admin",
] as const;

export type RoleId = (typeof ROLE_IDS)[number];

export const ROLE_LABELS: Record<RoleId, string> = {
  owner: "Owner",
  manager: "Manager",
  receptionist: "Receptionist",
  artist: "Artist",
  finance: "Finance",
  client: "Client",
  platform_admin: "Platform admin",
};

export const STUDIO_TEAM_ROLES = [
  "owner",
  "manager",
  "receptionist",
  "artist",
  "finance",
] as const satisfies readonly RoleId[];
