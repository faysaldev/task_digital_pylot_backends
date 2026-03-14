import { Router } from "express";
import { CustomersController } from "./customers.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requirePermission } from "../../guards/permission.guard";

const router = Router();

router.use(authenticate);

// Customer portal: own profile
router.get("/portal", CustomersController.getMyProfile);

// Admin routes
router.get("/", requirePermission("manage_users"), CustomersController.getAll);
router.get("/:id", requirePermission("manage_users"), CustomersController.getById);
router.post("/", requirePermission("manage_users"), CustomersController.create);
router.patch("/:id", requirePermission("manage_users"), CustomersController.update);

export default router;
