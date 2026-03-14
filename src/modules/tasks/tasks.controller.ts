import { Response } from "express";
import { TasksService } from "./tasks.service";
import { createTaskSchema, updateTaskSchema } from "./tasks.validation";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import { createAuditLog } from "../../middleware/audit.middleware";

export class TasksController {
  static getAll = catchAsync(async (req: AuthRequest, res: Response) => {
    const tasks = await TasksService.getAll();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Tasks retrieved successfully",
      data: tasks,
    });
  });

  static getById = catchAsync(async (req: AuthRequest, res: Response) => {
    const task = await TasksService.getById(req.params.id as string);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Task retrieved successfully",
      data: task,
    });
  });

  static create = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = createTaskSchema.parse(req.body);
    const task = await TasksService.create(data, req.user!.id);

    await createAuditLog(req.user!.id, "CREATE_TASK", "task", task.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Task created successfully",
      data: task,
    });
  });

  static update = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = updateTaskSchema.parse(req.body);
    const task = await TasksService.update(req.params.id as string, data);

    await createAuditLog(req.user!.id, "UPDATE_TASK", "task", task.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  });

  static delete = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await TasksService.delete(req.params.id as string);

    await createAuditLog(req.user!.id, "DELETE_TASK", "task", result.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Task deleted successfully",
      data: result,
    });
  });
}
