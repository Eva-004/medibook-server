import { Router } from "express";
import { stripeWebhook } from "../controllers/payment.controller.js";

const router = Router();

// Stripe webhook request গ্রহণ করে
router.post("/webhook", stripeWebhook);

export default router;