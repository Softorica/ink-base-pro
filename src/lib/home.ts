import type { RoleId } from "@/lib/constants/roles";

export function homeFor(role: RoleId) {
  if (role === "client") {
    return "/portal/appointments";
  }
  if (role === "platform_admin") {
    return "/admin";
  }
  return "/dashboard";
}
