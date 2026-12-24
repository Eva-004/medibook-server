import { Request, Response } from "express";
import Stripe from "stripe";
import {
    createCheckoutSession,
    getPaymentHistory,
    handleSuccessfulPayment,
} from "../services/payment.service.js";
import { stripe } from "../config/stripe.js";

// Checkout session তৈরি করে
export const checkout = async (req: Request, res: Response) => {
    try {
        const result = await createCheckoutSession(
            res.locals.user.id,
            req.body.appointmentId
        );

        res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// Patient-এর payment history আনে
export const paymentHistory = async (
    req: Request,
    res: Response
) => {
    try {
        const data = await getPaymentHistory(res.locals.user.id);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        console.error("Payment history error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load payment history",
        });
    }
};

// Stripe webhook payment verify করে database update করে
export const stripeWebhook = async (
    req: Request,
    res: Response
) => {
    const signature = req.headers["stripe-signature"];

    if (!signature) {
        return res.status(400).send("Missing Stripe signature");
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (error) {
        console.error("Webhook signature error:", error);

        return res.status(400).send("Invalid webhook signature");
    }

    try {
        console.log("Stripe event received:", event.type);

        if (event.type === "checkout.session.completed") {
            const session = event.data.object as Stripe.Checkout.Session;

            console.log("Checkout payment status:", session.payment_status);

            if (session.payment_status === "paid" && session.metadata) {
                await handleSuccessfulPayment(
                    session.id,
                    session.metadata
                );

                console.log("Payment database updated:", session.id);
            }
        }

        return res.status(200).json({ received: true });
    } catch (error) {
        console.error("Webhook processing error:", error);

        return res.status(500).json({
            received: false,
            message: "Webhook processing failed",
        });
    }
};