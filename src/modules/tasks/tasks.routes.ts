import { Router } from "express";
import { TasksController } from "./tasks.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requirePermission } from "../../guards/permission.guard";

const router = Router();

router.use(authenticate);

router.get("/", requirePermission("view_tasks"), TasksController.getAll);
router.post("/", requirePermission("view_tasks"), TasksController.create);
router.get("/:id", requirePermission("view_tasks"), TasksController.getById);
router.patch("/:id", requirePermission("view_tasks"), TasksController.update);
router.delete("/:id", requirePermission("view_tasks"), TasksController.delete);

export default router;
