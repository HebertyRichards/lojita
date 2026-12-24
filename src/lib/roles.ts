import type { Role } from "@/schemas/auth";

const ADMIN_ROLES: Role[] = ["ADMIN", "FOUNDER"];

/** Only for what appears on screen. The API checks again on every action. */
export function entersAdmin(role: Role): boolean {
  return ADMIN_ROLES.includes(role);
}
