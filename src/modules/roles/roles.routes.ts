import { Router } from "express";
import { RolesController } from "./roles.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requirePermission } from "../../guards/permission.guard";

const router = Router();

router.use(authenticate);

router.get("/", RolesController.getAll);
router.post("/", requirePermission("manage_permissions"), RolesController.create);
router.get("/:id", RolesController.getById);
router.patch("/:id", requirePermission("manage_permissions"), RolesController.update);
router.delete("/:id", requirePermission("manage_permissions"), RolesController.delete);
router.put(
  "/:id/permissions",
  requirePermission("manage_permissions"),
  RolesController.assignPermissions
);

export default router;
