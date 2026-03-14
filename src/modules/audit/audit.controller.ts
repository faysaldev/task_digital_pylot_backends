import { Response } from "express";
import { AuditService } from "./audit.service";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthRequest } from "../../middleware/auth.middleware";

export class AuditController {
  static getAll = catchAsync(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const logs = await AuditService.getAll(page, limit);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Audit logs retrieved successfully",
      data: logs,
      meta: { page, limit },
    });
  });
}
