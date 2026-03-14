import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { AppError } from "../utils/appError";
import { db } from "../database/db";
import { rolePermissions, userPermissions, permissions } from "../database/schema";
import { eq, inArray } from "drizzle-orm";

/**
 * Resolves effective permissions for a user.
 * Effective = role_permissions UNION user_permissions (overrides)
 */
export const getEffectivePermissions = async (
  userId: string,
  roleId: string | null
): Promise<string[]> => {
  const permSlugs = new Set<string>();

  // Get role-based permissions
  if (roleId) {
    const rolePerms = await db
      .select({ slug: permissions.slug })
      .from(rolePermissions)
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(rolePermissions.roleId, roleId));

    rolePerms.forEach((p) => permSlugs.add(p.slug));
  }

  // Get user-specific permission overrides
  const userPerms = await db
    .select({ slug: permissions.slug })
    .from(userPermissions)
    .innerJoin(permissions, eq(userPermissions.permissionId, permissions.id))
    .where(eq(userPermissions.userId, userId));

  userPerms.forEach((p) => permSlugs.add(p.slug));

  return Array.from(permSlugs);
};

/**
 * Permission guard middleware factory.
 * Usage: requirePermission('manage_users')
 */
export const requirePermission = (...requiredPermissions: string[]) => {
  return async (req: AuthRequest, _res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AppError("Authentication required.", 401);
      }

      const effectivePerms = await getEffectivePermissions(
        req.user.id,
        req.user.roleId
      );

      const hasPermission = requiredPermissions.every((perm) =>
        effectivePerms.includes(perm)
      );

      if (!hasPermission) {
        throw new AppError(
          "You do not have permission to perform this action.",
          403
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
