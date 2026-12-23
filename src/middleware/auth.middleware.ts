import { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";

// Checks user authentication and restricts doctor-only routes.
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

        res.locals.user = session.user;
        next();
    } catch {
        res.status(401).json({
            success: false,
            message: "Authentication failed",
        });
    }
};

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