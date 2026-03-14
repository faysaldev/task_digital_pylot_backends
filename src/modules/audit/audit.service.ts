import { db } from "../../database/db";
import { auditLogs, users } from "../../database/schema";
import { eq, desc } from "drizzle-orm";

export class AuditService {
  static async getAll(page: number = 1, limit: number = 50) {
    const offset = (page - 1) * limit;

    const logs = await db
      .select({
        id: auditLogs.id,
        actorId: auditLogs.actorId,
        actorName: users.name,
        actorEmail: users.email,
        action: auditLogs.action,
        targetType: auditLogs.targetType,
        targetId: auditLogs.targetId,
        metadata: auditLogs.metadata,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.actorId, users.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset);

    return logs;
  }
}
