import { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { db } from "../config/db.js";

// Checks authentication and blocks restricted users.
export const requireAuth: RequestHandler = async (req, res, next) => {
    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        if (!session) {
            res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }

        // Checks whether the user is blocked by admin.
        const user = await db.collection("user").findOne({
            id: session.user.id,
        });

        if (user?.isBlocked) {
            res.status(403).json({
                success: false,
                message: "Your account has been blocked by admin",
            });
            return;
        }

        res.locals.user = {
            ...session.user,
            role: user?.role || session.user.role,
        };

        next();
    } catch {
        res.status(401).json({
            success: false,
            message: "Authentication failed",
        });
    }
};

// Only doctors can access doctor routes.
export const requireDoctor: RequestHandler = (req, res, next) => {
    if (res.locals.user?.role !== "doctor") {
        res.status(403).json({
            success: false,
            message: "Only doctors can access this resource",
        });
        return;
    }

    next();
};

// Only admins can access admin routes.
export const requireAdmin: RequestHandler = (req, res, next) => {
    if (res.locals.user?.role !== "admin") {
        res.status(403).json({
            success: false,
            message: "Admin access required",
        });
        return;
    }

    next();
};