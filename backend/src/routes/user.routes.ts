import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import {
  listUsers,
  getUser,
  changeRole,
  changeStatus,
} from "../controllers/user.controller";
const router = Router();
router.use(authenticate, requireRole(["ADMIN"]));
router.get("/", listUsers);
router.get("/:id", getUser);
router.patch("/:id/role", changeRole);
router.patch("/:id/status", changeStatus);
export default router;
