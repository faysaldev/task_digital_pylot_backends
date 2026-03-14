import { Router } from "express";
import { ReportsController } from "./reports.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requirePermission } from "../../guards/permission.guard";

const router = Router();

router.use(authenticate);

// Dashboard needs 'view_dashboard'
router.get("/dashboard-stats", requirePermission("view_dashboard"), ReportsController.dashboardStats);

// The rest need 'view_reports'
router.use(requirePermission("view_reports"));

router.get("/lead-conversion", ReportsController.leadConversion);
router.get("/agent-performance", ReportsController.agentPerformance);
router.get("/task-completion", ReportsController.taskCompletion);

export default router;
