import type { Role } from "@prisma/client";

export const ROLE_HIERARCHY: Record<Role, number> = {
  USER: 0,
  MODERATOR: 1,
  ADMIN: 2,
};

/**
 * Check if a user has at least the required role.
 */
export function hasRole(
  userRole: Role | undefined,
  requiredRole: Role
): boolean {
  if (!userRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

/**
 * Check if a user can edit/delete a resource they don't own.
 * Admins and moderators can moderate all content.
 * Users can only edit/delete their own content.
 */
export function canModify(
  userRole: Role | undefined,
  ownerId: string,
  userId: string | undefined
): boolean {
  if (!userId) return false;
  // User is the owner
  if (userId === ownerId) return true;
  // Moderator or Admin
  if (userRole && ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY.MODERATOR) {
    return true;
  }
  return false;
}

/**
 * Check if user is admin.
 */
export function isAdmin(role: Role | undefined): boolean {
  return role === "ADMIN";
}

/**
 * Check if user can access admin panel.
 */
export function canAccessAdmin(role: Role | undefined): boolean {
  return hasRole(role, "ADMIN");
}
