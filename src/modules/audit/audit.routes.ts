import { Router } from "express";
import { AuditController } from "./audit.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requirePermission } from "../../guards/permission.guard";

const router = Router();

router.use(authenticate);
router.get("/", requirePermission("view_audit_log"), AuditController.getAll);

export default router;
