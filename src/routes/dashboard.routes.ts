import { Router } from "express";
import { dashboardStats } from "../controllers/dashboard.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Logged-in user-এর dashboard data
router.get("/stats", requireAuth, dashboardStats);

export default router;