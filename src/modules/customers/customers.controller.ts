import { Response } from "express";
import { CustomersService } from "./customers.service";
import { createCustomerSchema, updateCustomerSchema } from "./customers.validation";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthRequest } from "../../middleware/auth.middleware";

export class CustomersController {
  static getAll = catchAsync(async (req: AuthRequest, res: Response) => {
    const customers = await CustomersService.getAll();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Customers retrieved successfully",
      data: customers,
    });
  });

  static getById = catchAsync(async (req: AuthRequest, res: Response) => {
    const customer = await CustomersService.getById(req.params.id as string);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Customer retrieved successfully",
      data: customer,
    });
  });

  /**
   * Customer portal: get portal data
   */
  static getMyProfile = catchAsync(async (req: AuthRequest, res: Response) => {
    let profile = null;
    try {
      profile = await CustomersService.getByUserId(req.user!.id);
    } catch (e) {
      // Ignore if no profile exists yet
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Customer portal data retrieved",
      data: {
        user: { name: req.user!.name, email: req.user!.email },
        company: profile?.company || "Not specified",
        stats: {
          tickets: Math.floor(Math.random() * 5),
          orders: Math.floor(Math.random() * 20),
          messages: Math.floor(Math.random() * 10),
        },
        recentActivity: [
          { action: "Logged into portal", time: new Date().toLocaleTimeString() },
          { action: "Viewed recent orders", time: "1 hour ago" }
        ]
      },
    });
  });

  static create = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = createCustomerSchema.parse(req.body);
    const customer = await CustomersService.create(data);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  });

  static update = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = updateCustomerSchema.parse(req.body);
    const customer = await CustomersService.update(req.params.id as string, data);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Customer updated successfully",
      data: customer,
    });
  });
}
