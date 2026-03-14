import { db } from "../../database/db";
import { roles, rolePermissions, permissions } from "../../database/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../../utils/appError";
import { CreateRoleInput, UpdateRoleInput } from "./roles.validation";

export class RolesService {
  static async getAll() {
    return db.query.roles.findMany({
      with: {
        rolePermissions: {
          with: {
            permission: true,
          },
        },
      },
      orderBy: (roles, { asc }) => [asc(roles.name)],
    });
  }

  static async getById(id: string) {
    const role = await db.query.roles.findFirst({
      where: eq(roles.id, id),
      with: {
        rolePermissions: {
          with: {
            permission: true,
          },
        },
      },
    });
    if (!role) throw new AppError("Role not found.", 404);
    return role;
  }

  static async create(data: CreateRoleInput) {
    const existing = await db.query.roles.findFirst({
      where: eq(roles.name, data.name),
    });
    if (existing) throw new AppError("Role name already exists.", 409);

    const [role] = await db.insert(roles).values(data).returning();
    return role;
  }

  static async update(id: string, data: UpdateRoleInput) {
    const existing = await db.query.roles.findFirst({
      where: eq(roles.id, id),
    });
    if (!existing) throw new AppError("Role not found.", 404);

    const [role] = await db.update(roles).set(data).where(eq(roles.id, id)).returning();
    return role;
  }

  static async delete(id: string) {
    const existing = await db.query.roles.findFirst({
      where: eq(roles.id, id),
    });
    if (!existing) throw new AppError("Role not found.", 404);

    await db.delete(roles).where(eq(roles.id, id));
    return { id };
  }

  /**
   * Assign permissions to a role
   */
  static async assignPermissions(roleId: string, permissionIds: string[]) {
    // Clear existing role permissions
    await db.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId));

    // Insert new permissions
    if (permissionIds.length > 0) {
      await db.insert(rolePermissions).values(
        permissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        }))
      );
    }

    return RolesService.getById(roleId);
  }
}
