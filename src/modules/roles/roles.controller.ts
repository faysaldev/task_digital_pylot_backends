import { Response } from "express";
import { RolesService } from "./roles.service";
import { createRoleSchema, updateRoleSchema } from "./roles.validation";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import { createAuditLog } from "../../middleware/audit.middleware";
import { z } from "zod";

export class RolesController {
  static getAll = catchAsync(async (req: AuthRequest, res: Response) => {
    const roles = await RolesService.getAll();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Roles retrieved successfully",
      data: roles,
    });
  });

  static getById = catchAsync(async (req: AuthRequest, res: Response) => {
    const role = await RolesService.getById(req.params.id as string);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Role retrieved successfully",
      data: role,
    });
  });

  static create = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = createRoleSchema.parse(req.body);
    const role = await RolesService.create(data);

    await createAuditLog(req.user!.id, "CREATE_ROLE", "role", role.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Role created successfully",
      data: role,
    });
  });

  static update = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = updateRoleSchema.parse(req.body);
    const role = await RolesService.update(req.params.id as string, data);

    await createAuditLog(req.user!.id, "UPDATE_ROLE", "role", role.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Role updated successfully",
      data: role,
    });
  });

  static delete = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await RolesService.delete(req.params.id as string);

    await createAuditLog(req.user!.id, "DELETE_ROLE", "role", result.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Role deleted successfully",
      data: result,
    });
  });

  static assignPermissions = catchAsync(async (req: AuthRequest, res: Response) => {
    const { permissionIds } = z
      .object({ permissionIds: z.array(z.string().uuid()) })
      .parse(req.body);

    const role = await RolesService.assignPermissions(req.params.id as string, permissionIds);

    await createAuditLog(req.user!.id, "ASSIGN_ROLE_PERMISSIONS", "role", req.params.id as string, {
      permissionIds,
    });

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Permissions assigned to role",
      data: role,
    });
  });
}
