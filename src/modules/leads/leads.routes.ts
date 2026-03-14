import { Router } from "express";
import { LeadsController } from "./leads.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requirePermission } from "../../guards/permission.guard";

const router = Router();

router.use(authenticate);

router.get("/", requirePermission("view_leads"), LeadsController.getAll);
router.post("/", requirePermission("create_leads"), LeadsController.create);
router.get("/:id", requirePermission("view_leads"), LeadsController.getById);
router.patch("/:id", requirePermission("create_leads"), LeadsController.update);
router.delete("/:id", requirePermission("create_leads"), LeadsController.delete);

export default router;
