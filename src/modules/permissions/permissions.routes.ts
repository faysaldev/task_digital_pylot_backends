import { Router } from "express";
import { PermissionsController } from "./permissions.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requirePermission } from "../../guards/permission.guard";

const router = Router();

router.use(authenticate);

router.get("/", PermissionsController.getAll);
router.patch(
  "/users/:id",
  requirePermission("manage_permissions"),
  PermissionsController.updateUserPermissions
);

export default router;
