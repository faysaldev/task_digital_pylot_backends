import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { AppError } from "../utils/appError";
import { db } from "../database/db";
import { auditLogs } from "../database/schema";

/**
 * Creates an audit log entry for critical actions.
 */
export const createAuditLog = async (
  actorId: string,
  action: string,
  targetType?: string,
  targetId?: string,
  metadata?: Record<string, any>
) => {
  await db.insert(auditLogs).values({
    actorId,
    action,
    targetType,
    targetId,
    metadata,
  });
};
