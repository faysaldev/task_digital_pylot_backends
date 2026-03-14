import { Response } from "express";
import { UsersService } from "./users.service";
import { createUserSchema, updateUserSchema } from "./users.validation";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import { createAuditLog } from "../../middleware/audit.middleware";

export class UsersController {
  static getAll = catchAsync(async (req: AuthRequest, res: Response) => {
    const users = await UsersService.getAll();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Users retrieved successfully",
      data: users,
    });
  });

  static getById = catchAsync(async (req: AuthRequest, res: Response) => {
    const user = await UsersService.getById(req.params.id as string);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User retrieved successfully",
      data: user,
    });
  });

  static create = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = createUserSchema.parse(req.body);
    const user = await UsersService.create(data, req.user?.id);

    await createAuditLog(req.user!.id, "CREATE_USER", "user", user.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User created successfully",
      data: user,
    });
  });

  static update = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = updateUserSchema.parse(req.body);
    const user = await UsersService.update(req.params.id as string, data);

    await createAuditLog(req.user!.id, "UPDATE_USER", "user", user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User updated successfully",
      data: user,
    });
  });

  static delete = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await UsersService.delete(req.params.id as string);

    await createAuditLog(req.user!.id, "DELETE_USER", "user", result.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User deleted successfully",
      data: result,
    });
  });
}
