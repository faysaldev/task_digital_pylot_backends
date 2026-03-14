import { Router } from "express";
import { UsersController } from "./users.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requirePermission } from "../../guards/permission.guard";

const router = Router();

router.use(authenticate);

router.get("/", requirePermission("manage_users"), UsersController.getAll);
router.post("/", requirePermission("manage_users"), UsersController.create);
router.get("/:id", requirePermission("manage_users"), UsersController.getById);
router.patch("/:id", requirePermission("manage_users"), UsersController.update);
router.delete("/:id", requirePermission("manage_users"), UsersController.delete);

export default router;
