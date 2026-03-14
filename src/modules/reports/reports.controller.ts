import { db } from "../../database/db";
import { leads, tasks, users, auditLogs } from "../../database/schema";
import { eq, sql, count } from "drizzle-orm";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import { Response } from "express";

export class ReportsController {
  /**
   * Dashboard statistics
   */
  static dashboardStats = catchAsync(async (req: AuthRequest, res: Response) => {
    const [usersCount] = await db.select({ count: count() }).from(users);
    const [leadsCount] = await db.select({ count: count() }).from(leads);
    const [tasksCount] = await db.select({ count: count() }).from(tasks);
    const [auditCount] = await db.select({ count: count() }).from(auditLogs);
    
    const recentLeads = await db.select().from(leads).orderBy(sql`${leads.createdAt} DESC`).limit(4);
    const recentActivity = await db.select().from(auditLogs).orderBy(sql`${auditLogs.createdAt} DESC`).limit(4);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Dashboard stats",
      data: {
        users: usersCount.count,
        leads: leadsCount.count,
        tasks: tasksCount.count,
        activity: auditCount.count,
        recentLeads,
        recentActivity
      },
    });
  });

  /**
   * Lead conversion report: count leads by status
   */
  static leadConversion = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await db
      .select({
        status: leads.status,
        count: count(),
      })
      .from(leads)
      .groupBy(leads.status);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Lead conversion report",
      data: result,
    });
  });

  /**
   * Agent performance: count tasks completed per agent
   */
  static agentPerformance = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await db
      .select({
        agentId: tasks.assignedTo,
        agentName: users.name,
        totalTasks: count(),
      })
      .from(tasks)
      .leftJoin(users, eq(tasks.assignedTo, users.id))
      .groupBy(tasks.assignedTo, users.name);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Agent performance report",
      data: result,
    });
  });

  /**
   * Task completion: count tasks by status
   */
  static taskCompletion = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await db
      .select({
        status: tasks.status,
        count: count(),
      })
      .from(tasks)
      .groupBy(tasks.status);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Task completion report",
      data: result,
    });
  });
}
