import { Router } from "express";
import {
    allUsers,
    updateUserRole,
    blockUser,
    allPayments,
} from "../controllers/admin.controller.js";
import {
    requireAuth,
    requireAdmin,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/users", allUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/block", blockUser);
router.get("/payments", allPayments);

export default router;