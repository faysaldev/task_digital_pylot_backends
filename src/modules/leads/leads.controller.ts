import { Response } from "express";
import { LeadsService } from "./leads.service";
import { createLeadSchema, updateLeadSchema } from "./leads.validation";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import { createAuditLog } from "../../middleware/audit.middleware";

export class LeadsController {
  static getAll = catchAsync(async (req: AuthRequest, res: Response) => {
    const leads = await LeadsService.getAll();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Leads retrieved successfully",
      data: leads,
    });
  });

  static getById = catchAsync(async (req: AuthRequest, res: Response) => {
    const lead = await LeadsService.getById(req.params.id as string);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Lead retrieved successfully",
      data: lead,
    });
  });

  static create = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = createLeadSchema.parse(req.body);
    const lead = await LeadsService.create(data, req.user!.id);

    await createAuditLog(req.user!.id, "CREATE_LEAD", "lead", lead.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Lead created successfully",
      data: lead,
    });
  });

  static update = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = updateLeadSchema.parse(req.body);
    const lead = await LeadsService.update(req.params.id as string, data);

    await createAuditLog(req.user!.id, "UPDATE_LEAD", "lead", lead.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Lead updated successfully",
      data: lead,
    });
  });

  static delete = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await LeadsService.delete(req.params.id as string);

    await createAuditLog(req.user!.id, "DELETE_LEAD", "lead", result.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Lead deleted successfully",
      data: result,
    });
  });
}
