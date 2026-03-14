import { db } from "../../database/db";
import {
  permissions,
  userPermissions,
  rolePermissions,
} from "../../database/schema";
import { eq, inArray } from "drizzle-orm";
import { AppError } from "../../utils/appError";
import { getEffectivePermissions } from "../../guards/permission.guard";

export class PermissionsService {
  /**
   * Get all available permissions in the system
   */
  static async getAll() {
    return db.query.permissions.findMany({
      orderBy: (permissions, { asc }) => [asc(permissions.name)],
    });
  }

  /**
   * Get effective permissions for a specific user
   */
  static async getUserEffectivePermissions(userId: string, roleId: string | null) {
    return getEffectivePermissions(userId, roleId);
  }

  /**
   * Update user-specific permission overrides.
   * Enforces grant ceiling rule: the grantor cannot assign permissions they don't have.
   */
  static async updateUserPermissions(
    targetUserId: string,
    permissionIds: string[],
    grantorId: string,
    grantorRoleId: string | null
  ) {
    // Grant ceiling rule: grantor must have all permissions they are trying to assign
    const grantorPermissions = await getEffectivePermissions(grantorId, grantorRoleId);

    if (permissionIds.length > 0) {
      // Fetch the slugs for the requested permission IDs
      const requestedPerms = await db
        .select({ slug: permissions.slug })
        .from(permissions)
        .where(inArray(permissions.id, permissionIds));

      const requestedSlugs = requestedPerms.map((p) => p.slug);

      // Check if grantor has all requested permissions
      const unauthorized = requestedSlugs.filter(
        (slug) => !grantorPermissions.includes(slug)
      );

      if (unauthorized.length > 0) {
        throw new AppError(
          `You cannot assign permissions you don't have: ${unauthorized.join(", ")}`,
          403
        );
      }
    }

    // Clear existing user permissions
    await db.delete(userPermissions).where(eq(userPermissions.userId, targetUserId));

    // Insert new user permissions
    if (permissionIds.length > 0) {
      await db.insert(userPermissions).values(
        permissionIds.map((permissionId) => ({
          userId: targetUserId,
          permissionId,
        }))
      );
    }

    return { userId: targetUserId, permissionIds };
  }
}
