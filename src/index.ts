import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { globalErrorHandler } from "./middleware/globalErrorHandler";

// Import routes
import authRoutes from "./modules/auth/auth.routes";
import usersRoutes from "./modules/users/users.routes";
import rolesRoutes from "./modules/roles/roles.routes";
import permissionsRoutes from "./modules/permissions/permissions.routes";
import auditRoutes from "./modules/audit/audit.routes";
import leadsRoutes from "./modules/leads/leads.routes";
import tasksRoutes from "./modules/tasks/tasks.routes";
import reportsRoutes from "./modules/reports/reports.routes";
import customersRoutes from "./modules/customers/customers.routes";
import { sendResponse } from "./utils/sendResponse";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Global Middleware ─────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── Health Check ──────────────────────────────────────
app.get("/api/health", (_req, res) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "RBAC Backend is running 🚀",
    data: {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

// ─── API Routes ────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/permissions", permissionsRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/leads", leadsRoutes);
app.use("/api/tasks", tasksRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/customers", customersRoutes);

// ─── 404 Handler ───────────────────────────────────────
app.all("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// ─── Global Error Handler ──────────────────────────────
app.use(globalErrorHandler);

// ─── Start Server ──────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║   RBAC Backend Server                    ║
  ║   Running on http://localhost:${PORT}       ║
  ║   Environment: ${process.env.NODE_ENV || "development"}          ║
  ╚══════════════════════════════════════════╝
  `);
});

export default app;
