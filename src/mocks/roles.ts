import { ROLE_IDS, ROLE_LABELS } from "@/lib/constants/roles";
import type { Role } from "@/schemas/entities";

export const roles: Role[] = ROLE_IDS.map((key) => ({
  id: `role_${key}`,
  key,
  name: ROLE_LABELS[key],
}));
