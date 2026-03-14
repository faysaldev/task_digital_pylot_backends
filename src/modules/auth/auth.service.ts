import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../../database/db";
import { users } from "../../database/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../../utils/appError";
import { getEffectivePermissions } from "../../guards/permission.guard";

export class AuthService {
  /**
   * Login: verify credentials and return tokens
   */
  static async login(email: string, password: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      throw new AppError("Invalid email or password.", 401);
    }

    if (user.status !== "active") {
      throw new AppError("Account is suspended or banned.", 403);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError("Invalid email or password.", 401);
    }

    const accessToken = AuthService.generateAccessToken(user.id);
    const refreshToken = AuthService.generateRefreshToken(user.id);

    // Get effective permissions
    const permissions = await getEffectivePermissions(user.id, user.roleId);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
        status: user.status,
        permissions,
      },
    };
  }

  /**
   * Refresh: generate new access token from refresh token
   */
  static async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as {
        userId: string;
      };

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, decoded.userId))
        .limit(1);

      if (!user || user.status !== "active") {
        throw new AppError("Invalid refresh token.", 401);
      }

      const accessToken = AuthService.generateAccessToken(user.id);
      const refreshToken = AuthService.generateRefreshToken(user.id);
      const permissions = await getEffectivePermissions(user.id, user.roleId);

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          roleId: user.roleId,
          status: user.status,
          permissions,
        },
      };
    } catch (error) {
      throw new AppError("Invalid or expired refresh token.", 401);
    }
  }

  private static generateAccessToken(userId: string): string {
    return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET!, {
      expiresIn: 900, // 15 minutes in seconds
    });
  }

  private static generateRefreshToken(userId: string): string {
    return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: 604800, // 7 days in seconds
    });
  }
}
