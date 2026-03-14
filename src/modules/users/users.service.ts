import bcrypt from "bcryptjs";
import { db } from "../../database/db";
import { users } from "../../database/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../../utils/appError";
import { CreateUserInput, UpdateUserInput } from "./users.validation";

export class UsersService {
  static async getAll() {
    return db.query.users.findMany({
      columns: {
        passwordHash: false,
      },
      with: {
        role: true,
      },
      orderBy: (users, { desc }) => [desc(users.createdAt)],
    });
  }

  static async getById(id: string) {
    const user = await db.query.users.findFirst({
      where: eq(users.id, id),
      columns: {
        passwordHash: false,
      },
      with: {
        role: true,
        userPermissions: {
          with: {
            permission: true,
          },
        },
      },
    });

    if (!user) throw new AppError("User not found.", 404);
    return user;
  }

  static async create(data: CreateUserInput, createdBy?: string) {
    // Check if email exists
    const existing = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    });
    if (existing) throw new AppError("Email already in use.", 409);

    const passwordHash = await bcrypt.hash(data.password, 12);

    const [user] = await db
      .insert(users)
      .values({
        name: data.name,
        email: data.email,
        passwordHash,
        roleId: data.roleId,
        status: data.status || "active",
        createdBy,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        roleId: users.roleId,
        status: users.status,
        createdAt: users.createdAt,
      });

    return user;
  }

  static async update(id: string, data: UpdateUserInput) {
    const existing = await db.query.users.findFirst({
      where: eq(users.id, id),
    });
    if (!existing) throw new AppError("User not found.", 404);

    const updateData: Record<string, any> = { ...data, updatedAt: new Date() };

    if (data.password) {
      updateData.passwordHash = await bcrypt.hash(data.password, 12);
      delete updateData.password;
    }

    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        roleId: users.roleId,
        status: users.status,
        updatedAt: users.updatedAt,
      });

    return user;
  }

  static async delete(id: string) {
    const existing = await db.query.users.findFirst({
      where: eq(users.id, id),
    });
    if (!existing) throw new AppError("User not found.", 404);

    await db.delete(users).where(eq(users.id, id));
    return { id };
  }
}
