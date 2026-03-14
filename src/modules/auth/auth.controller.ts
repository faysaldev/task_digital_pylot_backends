import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { loginSchema } from "./auth.validation";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { createAuditLog } from "../../middleware/audit.middleware";

export class AuthController {
  static login = catchAsync(async (req: Request, res: Response) => {
    const { email, password } = loginSchema.parse(req.body);
    const result = await AuthService.login(email, password);

    // Set refresh token as httpOnly cookie
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Log login action
    await createAuditLog(result.user.id, "LOGIN", "user", result.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  });

  static logout = catchAsync(async (req: Request, res: Response) => {
    res.clearCookie("refreshToken");

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Logout successful",
    });
  });

  static refresh = catchAsync(async (req: Request, res: Response) => {
    const token = req.cookies?.refreshToken;
    if (!token) {
      res.status(401).json({ success: false, message: "No refresh token provided." });
      return;
    }

    const result = await AuthService.refreshToken(token);

    // Rotate refresh token
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Token refreshed",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  });
}
