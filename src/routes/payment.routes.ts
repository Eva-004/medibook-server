import { Router } from "express";
import {
    checkout,
    paymentHistory,
} from "../controllers/payment.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/checkout", requireAuth, checkout);
router.get("/history", requireAuth, paymentHistory);

export default router;