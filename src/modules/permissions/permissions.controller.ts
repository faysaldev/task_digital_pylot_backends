import { Response } from "express";
import { PermissionsService } from "./permissions.service";
import { updateUserPermissionsSchema } from "./permissions.validation";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import { createAuditLog } from "../../middleware/audit.middleware";

export class PermissionsController {
  static getAll = catchAsync(async (req: AuthRequest, res: Response) => {
    const permissions = await PermissionsService.getAll();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Permissions retrieved successfully",
      data: permissions,
    });
  });

  static updateUserPermissions = catchAsync(async (req: AuthRequest, res: Response) => {
    const { permissionIds } = updateUserPermissionsSchema.parse(req.body);
    const targetUserId = req.params.id as string;

    const result = await PermissionsService.updateUserPermissions(
      targetUserId,
      permissionIds,
      req.user!.id,
      req.user!.roleId
    );

    await createAuditLog(
      req.user!.id,
      "UPDATE_USER_PERMISSIONS",
      "user",
      targetUserId
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User permissions updated successfully",
      data: result,
    });
  });
}
